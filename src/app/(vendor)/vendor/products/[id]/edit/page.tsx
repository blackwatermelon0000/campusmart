import Link from "next/link";
import { notFound } from "next/navigation";
import { UserRole, VendorStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { updateProductAction } from "../../actions";
import { ProductForm, productFormError } from "../../product-form";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, { error }, user] = await Promise.all([
    params,
    searchParams,
    requireRole(UserRole.VENDOR),
  ]);
  const vendor = await prisma.vendor.findFirst({
    where: { ownerId: user.id },
    select: { id: true, status: true },
  });
  if (!vendor) notFound();

  const [product, categories] = await Promise.all([
    prisma.product.findFirst({
      where: { id, vendorId: vendor.id },
      select: {
        id: true,
        title: true,
        description: true,
        priceCents: true,
        stock: true,
        categoryId: true,
        status: true,
        images: {
          select: { id: true, url: true, position: true },
          orderBy: { position: "asc" },
        },
      },
    }),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);
  if (!product) notFound();

  return (
    <section>
      <h1 className="page-title">Edit product</h1>
      {vendor.status === VendorStatus.APPROVED ? (
        <ProductForm
          action={updateProductAction}
          categories={categories}
          product={product}
          submitLabel="Save changes"
          error={productFormError(error)}
        />
      ) : (
        <p className="info-card">Your vendor account must be approved before products can be edited.</p>
      )}
      <p><Link className="text-link" href="/vendor/products">Back to my products</Link></p>
    </section>
  );
}
