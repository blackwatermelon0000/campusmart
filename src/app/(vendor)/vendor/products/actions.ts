"use server";

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  ProductStatus,
  UserRole,
  VendorStatus,
} from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseVendorProductInput } from "@/lib/product-input";
import {
  validateProductImages,
  type ValidatedProductImage,
} from "@/lib/product-images";

type StoredImage = { url: string; path: string; position: number };

function getText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function getProductInput(formData: FormData) {
  return parseVendorProductInput({
    title: getText(formData, "title"),
    description: getText(formData, "description"),
    price: getText(formData, "price"),
    stock: getText(formData, "stock"),
    categoryId: getText(formData, "categoryId"),
  });
}

function getImageFiles(formData: FormData): { files: File[]; invalid: boolean } {
  const entries = formData.getAll("images");
  const invalid = entries.some(
    (entry) => typeof entry === "string" && entry.trim().length > 0,
  );
  const files = entries.filter(
    (entry): entry is File => entry instanceof File && entry.size > 0,
  );
  return { files, invalid };
}

async function storeProductImages(
  images: ValidatedProductImage[],
  position: number,
): Promise<StoredImage[]> {
  if (images.length === 0) return [];

  const directory = join(process.cwd(), "uploads", "products");
  await mkdir(directory, { recursive: true });

  const stored: StoredImage[] = [];
  try {
    for (const [index, image] of images.entries()) {
      const fileName = `${randomUUID()}.${image.extension}`;
      const filePath = join(directory, fileName);
      await writeFile(filePath, image.bytes, { flag: "wx" });
      stored.push({
        url: `/uploads/${fileName}`,
        path: filePath,
        position: position + index,
      });
    }
  } catch (error) {
    await Promise.all(stored.map((image) => unlink(image.path)));
    throw error;
  }
  return stored;
}

async function removeStoredImages(images: StoredImage[]): Promise<void> {
  await Promise.all(images.map((image) => unlink(image.path)));
}

async function getApprovedVendor() {
  const user = await requireRole(UserRole.VENDOR, "/vendor/products");
  const vendor = await prisma.vendor.findFirst({
    where: { ownerId: user.id },
    select: { id: true, status: true },
  });

  if (!vendor) redirect("/vendor/dashboard?notice=shop-missing");
  if (vendor.status !== VendorStatus.APPROVED) {
    redirect("/vendor/dashboard?notice=pending");
  }
  return vendor;
}

async function validateCategory(categoryId: string): Promise<boolean> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  return category !== null;
}

function refreshProductPages(): void {
  updateTag("products");
  updateTag("vendors");
}

export async function createProductAction(formData: FormData): Promise<void> {
  const vendor = await getApprovedVendor();
  const input = getProductInput(formData);
  const imageFiles = getImageFiles(formData);
  if (!input) redirect("/vendor/products/new?error=invalid");
  if (imageFiles.invalid) redirect("/vendor/products/new?error=images");
  if (!(await validateCategory(input.categoryId))) {
    redirect("/vendor/products/new?error=category");
  }
  const validation = await validateProductImages(imageFiles.files, 0);
  if ("error" in validation) {
    redirect(`/vendor/products/new?error=${validation.error}`);
  }

  const images = await storeProductImages(validation.images, 0);
  try {
    await prisma.product.create({
      data: {
        ...input,
        vendorId: vendor.id,
        status: ProductStatus.PUBLISHED,
        images: {
          create: images.map(({ url, position }) => ({ url, position })),
        },
      },
      select: { id: true },
    });
  } catch (error) {
    await removeStoredImages(images);
    throw error;
  }

  refreshProductPages();
  redirect("/vendor/products?created=1");
}

export async function updateProductAction(formData: FormData): Promise<void> {
  const vendor = await getApprovedVendor();
  const productId = getText(formData, "productId");
  const expectedStock = Number(getText(formData, "expectedStock"));
  const input = getProductInput(formData);
  const imageFiles = getImageFiles(formData);
  const rawStatus = getText(formData, "status");

  if (
    !productId ||
    productId.length > 100 ||
    !input ||
    !Number.isSafeInteger(expectedStock) ||
    expectedStock < 0
  ) {
    redirect("/vendor/products?error=invalid");
  }
  if (rawStatus !== "draft" && rawStatus !== "published") {
    redirect(`/vendor/products/${encodeURIComponent(productId)}/edit?error=invalid`);
  }
  if (!(await validateCategory(input.categoryId))) {
    redirect(`/vendor/products/${encodeURIComponent(productId)}/edit?error=category`);
  }
  if (imageFiles.invalid) {
    redirect(`/vendor/products/${encodeURIComponent(productId)}/edit?error=images`);
  }

  const existingProduct = await prisma.product.findFirst({
    where: { id: productId, vendorId: vendor.id },
    select: {
      stock: true,
      images: { select: { position: true } },
    },
  });
  if (!existingProduct) redirect("/vendor/products?error=not-found");
  if (existingProduct.stock !== expectedStock) {
    redirect(`/vendor/products/${encodeURIComponent(productId)}/edit?error=conflict`);
  }
  const imageValidation = await validateProductImages(
    imageFiles.files,
    existingProduct.images.length,
  );
  if ("error" in imageValidation) {
    redirect(`/vendor/products/${encodeURIComponent(productId)}/edit?error=${imageValidation.error}`);
  }

  const nextPosition =
    Math.max(-1, ...existingProduct.images.map((image) => image.position)) + 1;
  const images = await storeProductImages(imageValidation.images, nextPosition);
  let updated = false;
  try {
    updated = await prisma.$transaction(async (transaction) => {
      const result = await transaction.product.updateMany({
        where: {
          id: productId,
          vendorId: vendor.id,
          stock: expectedStock,
        },
        data: {
          ...input,
          status:
            rawStatus === "published"
              ? ProductStatus.PUBLISHED
              : ProductStatus.DRAFT,
        },
      });
      if (result.count !== 1) return false;

      if (images.length > 0) {
        await transaction.productImage.createMany({
          data: images.map(({ url, position }) => ({
            productId,
            url,
            position,
          })),
        });
      }
      return true;
    });
  } catch (error) {
    await removeStoredImages(images);
    throw error;
  }
  if (!updated) {
    await removeStoredImages(images);
    redirect(`/vendor/products/${encodeURIComponent(productId)}/edit?error=conflict`);
  }

  refreshProductPages();
  redirect("/vendor/products?updated=1");
}

export async function removeProductAction(formData: FormData): Promise<void> {
  const vendor = await getApprovedVendor();
  const productId = getText(formData, "productId");
  if (!productId || productId.length > 100) {
    redirect("/vendor/products?error=invalid");
  }

  const result = await prisma.product.updateMany({
    where: { id: productId, vendorId: vendor.id },
    data: { status: ProductStatus.DRAFT },
  });
  if (result.count !== 1) redirect("/vendor/products?error=not-found");

  refreshProductPages();
  redirect("/vendor/products?removed=1");
}
