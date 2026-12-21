"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { UserRole } from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth";
import { reserveProduct } from "@/lib/reservations";

function getText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function reserveProductAction(formData: FormData): Promise<void> {
  const productId = getText(formData, "productId");
  const quantityValue = Number(getText(formData, "quantity"));

  if (!productId || productId.length > 100) redirect("/products");

  const productPath = `/products/${encodeURIComponent(productId)}`;
  const buyer = await requireRole(UserRole.BUYER, productPath);
  if (
    !Number.isSafeInteger(quantityValue) ||
    quantityValue < 1 ||
    quantityValue > 99
  ) {
    redirect(`${productPath}?reserve=invalid`);
  }
  const result = await reserveProduct(buyer.id, productId, quantityValue);

  if (result.status === "unavailable") {
    redirect(`${productPath}?reserve=unavailable`);
  }

  revalidateTag("products", "max");
  revalidatePath("/account/orders");
  redirect(`/account/orders/${result.orderId}?reserved=1`);
}
