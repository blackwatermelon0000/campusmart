"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ProductStatus,
  UserRole,
  VendorStatus,
} from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function updateWishlistAction(formData: FormData): Promise<void> {
  const productId = getText(formData, "productId");
  const intent = getText(formData, "intent");
  const source = getText(formData, "source");

  if (
    !productId ||
    productId.length > 100 ||
    (intent !== "save" && intent !== "remove") ||
    (source !== "product" && source !== "wishlist")
  ) {
    redirect("/account/wishlist?error=invalid");
  }

  const productPath = `/products/${encodeURIComponent(productId)}`;
  const buyer = await requireRole(UserRole.BUYER, productPath);
  if (intent === "save") {
    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        status: ProductStatus.PUBLISHED,
        vendor: { status: VendorStatus.APPROVED },
      },
      select: { id: true },
    });
    if (!product) redirect(`${productPath}?wishlist=unavailable`);

    await prisma.wishlistItem.upsert({
      where: {
        userId_productId: { userId: buyer.id, productId },
      },
      update: {},
      create: { userId: buyer.id, productId },
    });
  } else {
    await prisma.wishlistItem.deleteMany({
      where: { userId: buyer.id, productId },
    });
  }

  revalidatePath("/account/wishlist");
  revalidatePath(productPath);
  redirect(
    source === "wishlist"
      ? "/account/wishlist?updated=1"
      : `${productPath}?wishlist=${intent === "save" ? "saved" : "removed"}`,
  );
}
