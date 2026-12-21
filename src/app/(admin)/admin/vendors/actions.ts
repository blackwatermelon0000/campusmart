"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  UserRole,
  VendorStatus,
} from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function approveVendorAction(formData: FormData): Promise<void> {
  await requireRole(UserRole.ADMIN, "/admin/vendors");
  const vendorId = getText(formData, "vendorId");
  if (!vendorId || vendorId.length > 100) {
    redirect("/admin/vendors?error=invalid");
  }

  const result = await prisma.vendor.updateMany({
    where: { id: vendorId, status: VendorStatus.PENDING },
    data: { status: VendorStatus.APPROVED },
  });
  if (result.count !== 1) redirect("/admin/vendors?error=conflict");

  updateTag("vendors");
  updateTag("products");
  redirect("/admin/vendors?approved=1");
}
