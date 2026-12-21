import Link from "next/link";
import { notFound } from "next/navigation";
import { UserRole, VendorStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { createProductAction } from "../actions";
import { ProductForm, productFormError } from "../product-form";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function NewProductPage({ searchParams }: Props) {
  const [{ error }, user] = await Promise.all([
    searchParams,
    requireRole(UserRole.VENDOR),
  ]);
  const vendor = await prisma.vendor.findFirst({
    where: { ownerId: user.id },
    select: { status: true },
  });
  if (!vendor) notFound();

  if (vendor.status !== VendorStatus.APPROVED) {
    return (
      <section>
        <h1 className="page-title">Add a product</h1>
        <p className="info-card">Your vendor account must be approved before you can publish products.</p>
        <Link className="text-link" href="/vendor/products">Back to my products</Link>
      </section>
    );
  }

  const categories = await prisma.category.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <section>
      <h1 className="page-title">Add a product</h1>
      <p className="page-intro">New products are published in your approved shop.</p>
      <ProductForm
        action={createProductAction}
        categories={categories}
        submitLabel="Add product"
        error={productFormError(error)}
      />
    </section>
  );
}
