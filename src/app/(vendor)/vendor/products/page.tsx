import Link from "next/link";
import { notFound } from "next/navigation";
import { UserRole } from "@/generated/prisma/client";
import { EmptyState } from "@/components/marketplace";
import { removeProductAction } from "./actions";
import { formatPrice } from "@/lib/products";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

type Props = {
  searchParams: Promise<{ created?: string; updated?: string; removed?: string; error?: string }>;
};

export default async function VendorProductsPage({ searchParams }: Props) {
  const [{ error, created, updated, removed }, user] = await Promise.all([
    searchParams,
    requireRole(UserRole.VENDOR),
  ]);
  const vendor = await prisma.vendor.findFirst({
    where: { ownerId: user.id },
    select: { id: true, status: true },
  });
  if (!vendor) notFound();

  const products = await prisma.product.findMany({
    where: { vendorId: vendor.id },
    select: {
      id: true,
      title: true,
      priceCents: true,
      stock: true,
      status: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <section>
      <h1 className="page-title">My products</h1>
      <p className="page-intro">Create and update the products in your shop.</p>
      {vendor.status === "PENDING" ? (
        <p className="info-card">Your vendor account is waiting for approval. You can manage products after approval.</p>
      ) : (
        <p className="vendor-product-actions">
          <Link className="button" href="/vendor/products/new">Add a product</Link>
        </p>
      )}
      {created && <p role="status">Product added.</p>}
      {updated && <p role="status">Product updated.</p>}
      {removed && <p role="status">Listing removed from the public catalogue.</p>}
      {error === "not-found" && <p className="auth-error" role="alert">That product was not found in your shop.</p>}
      {error === "invalid" && <p className="auth-error" role="alert">The product details were invalid.</p>}
      {products.length === 0 ? (
        <EmptyState title="No products yet" message="Add a product after your vendor account is approved." />
      ) : (
        <div className="order-list">
          {products.map((product) => (
            <article className="content-card" key={product.id}>
              <h2>{product.title}</h2>
              <p>{formatPrice(product.priceCents)} · {product.stock} in stock · {product.status.toLowerCase()}</p>
              <div className="vendor-product-actions">
                <Link className="text-link" href={`/vendor/products/${product.id}/edit`}>Edit listing</Link>
                {product.status === "PUBLISHED" && (
                  <form action={removeProductAction}>
                    <input type="hidden" name="productId" value={product.id} />
                    <button className="text-button" type="submit">Remove listing</button>
                  </form>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
