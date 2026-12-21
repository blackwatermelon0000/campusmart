"use server";

import { redirect } from "next/navigation";
import {
  OrderStatus,
  UserRole,
  VendorStatus,
} from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

async function getApprovedVendorId(): Promise<string> {
  const user = await requireRole(UserRole.VENDOR, "/vendor/orders");
  const vendor = await prisma.vendor.findFirst({
    where: { ownerId: user.id },
    select: { id: true, status: true },
  });
  if (!vendor) redirect("/vendor/dashboard?notice=shop-missing");
  if (vendor.status !== VendorStatus.APPROVED) {
    redirect("/vendor/dashboard?notice=pending");
  }
  return vendor.id;
}

export async function updateVendorOrderStatusAction(
  formData: FormData,
): Promise<void> {
  const vendorId = await getApprovedVendorId();
  const orderId = getText(formData, "orderId");
  const nextStatus = getText(formData, "status");

  if (
    !orderId ||
    orderId.length > 100 ||
    (nextStatus !== "confirmed" && nextStatus !== "completed")
  ) {
    redirect("/vendor/orders?error=invalid");
  }

  const currentStatus =
    nextStatus === "confirmed"
      ? OrderStatus.RESERVED
      : OrderStatus.CONFIRMED;
  const targetStatus =
    nextStatus === "confirmed"
      ? OrderStatus.CONFIRMED
      : OrderStatus.COMPLETED;
  const result = await prisma.order.updateMany({
    where: {
      id: orderId,
      status: currentStatus,
      items: { some: { product: { vendorId } } },
    },
    data: { status: targetStatus },
  });

  if (result.count !== 1) redirect("/vendor/orders?error=conflict");
  redirect("/vendor/orders?updated=1");
}
