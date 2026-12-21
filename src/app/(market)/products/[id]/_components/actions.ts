"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  OrderStatus,
  ProductStatus,
  UserRole,
  VendorStatus,
} from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function submitReviewAction(formData: FormData): Promise<void> {
  const productId = getText(formData, "productId");
  const rating = Number(getText(formData, "rating"));
  const body = getText(formData, "body");
  if (!productId || productId.length > 100) redirect("/products");

  const productPath = `/products/${encodeURIComponent(productId)}`;
  const buyer = await requireRole(UserRole.BUYER, productPath);
  if (
    !Number.isSafeInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    body.length < 10 ||
    body.length > 1000
  ) {
    redirect(`${productPath}?review=invalid`);
  }

  const [product, completedOrder] = await Promise.all([
    prisma.product.findFirst({
      where: {
        id: productId,
        status: ProductStatus.PUBLISHED,
        vendor: { status: VendorStatus.APPROVED },
      },
      select: { id: true },
    }),
    prisma.orderItem.findFirst({
      where: {
        productId,
        order: { buyerId: buyer.id, status: OrderStatus.COMPLETED },
      },
      select: { id: true },
    }),
  ]);
  if (!product) redirect(`${productPath}?review=unavailable`);
  if (!completedOrder) redirect(`${productPath}?review=not-eligible`);

  await prisma.review.upsert({
    where: { productId_userId: { productId, userId: buyer.id } },
    update: { rating, body },
    create: { productId, userId: buyer.id, rating, body },
  });

  updateTag("products");
  updateTag("reviews");
  redirect(`${productPath}?review=submitted`);
}
