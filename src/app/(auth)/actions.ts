"use server";

import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import {
  UserRole,
  VendorStatus,
} from "@/generated/prisma/client";
import { postLoginPath } from "@/lib/auth-redirect";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/session";

const loginWindowMilliseconds = 15 * 60 * 1000;
const maximumLoginAttempts = 5;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function getText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function isRateLimited(email: string): boolean {
  const record = loginAttempts.get(email);
  if (!record || record.resetAt <= Date.now()) {
    loginAttempts.delete(email);
    return false;
  }
  return record.count >= maximumLoginAttempts;
}

function recordFailedLogin(email: string): void {
  const record = loginAttempts.get(email);
  if (!record || record.resetAt <= Date.now()) {
    loginAttempts.set(email, {
      count: 1,
      resetAt: Date.now() + loginWindowMilliseconds,
    });
    return;
  }
  record.count += 1;
}

export async function loginAction(formData: FormData): Promise<void> {
  const email = getText(formData, "email").trim().toLowerCase();
  const password = getText(formData, "password");
  const next = getText(formData, "next");

  if (!email || !password) redirect("/login?error=invalid");
  if (isRateLimited(email)) redirect("/login?error=rate-limit");
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    redirect("/login?error=setup");
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, role: true },
  });
  const passwordMatches = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false;

  if (!user || !passwordMatches) {
    recordFailedLogin(email);
    redirect("/login?error=invalid");
  }

  loginAttempts.delete(email);
  await createSession(user.id);
  redirect(postLoginPath(next, user.role));
}

export async function registerAction(formData: FormData): Promise<void> {
  const name = getText(formData, "name").trim();
  const email = getText(formData, "email").trim().toLowerCase();
  const password = getText(formData, "password");
  const requestedRole = getText(formData, "role");

  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    redirect("/register?error=setup");
  }

  if (
    name.length < 2 ||
    name.length > 80 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72 ||
    (requestedRole !== "buyer" && requestedRole !== "vendor")
  ) {
    redirect("/register?error=invalid");
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existingUser) redirect("/register?error=exists");

  const passwordHash = await bcrypt.hash(password, 10);
  const role =
    requestedRole === "vendor" ? UserRole.VENDOR : UserRole.BUYER;
  const user = await prisma.$transaction(async (transaction) => {
    const createdUser = await transaction.user.create({
      data: { name, email, passwordHash, role },
      select: { id: true, role: true },
    });

    if (role === UserRole.VENDOR) {
      const baseSlug =
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "campus-vendor";
      await transaction.vendor.create({
        data: {
          ownerId: createdUser.id,
          slug: `${baseSlug}-${randomBytes(3).toString("hex")}`,
          name,
          status: VendorStatus.PENDING,
        },
      });
    }

    return createdUser;
  });

  await createSession(user.id);
  redirect(postLoginPath(null, user.role));
}

export async function logoutAction(): Promise<void> {
  await deleteSession();
  redirect("/");
}
