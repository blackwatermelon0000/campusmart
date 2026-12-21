import Link from "next/link";
import { UserRole, ProductStatus, VendorStatus } from "@/generated/prisma/client";
import { EmptyState } from "@/components/marketplace";
import { formatPrice } from "@/lib/products";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { updateWishlistAction } from "./actions";

type Props = { searchParams: Promise<{ error?: string; updated?: string }> };

export default async function WishlistPage({ searchParams }: Props) {
  const [{ error, updated }, buyer] = await Promise.all([
    searchParams,
    requireRole(UserRole.BUYER),
  ]);
  const savedItems = await prisma.wishlistItem.findMany({
    where: {
      userId: buyer.id,
      product: {
        status: ProductStatus.PUBLISHED,
        vendor: { status: VendorStatus.APPROVED },
      },
    },
    select: {
      product: { select: { id: true, title: true, priceCents: true } },
    },
    orderBy: { product: { title: "asc" } },
  });

  return (
    <section>
      <h1 className="page-title">Wishlist</h1>
      <p className="page-intro">Keep track of products you want to come back to.</p>
      {updated && <p role="status">Wishlist updated.</p>}
      {error === "invalid" && <p className="auth-error" role="alert">That wishlist update was invalid.</p>}
      {savedItems.length === 0 ? (
        <div className="orders-empty">
          <EmptyState title="Your wishlist is empty" message="Browse products and save your favourites here." />
        </div>
      ) : (
        <div className="order-list">
          {savedItems.map(({ product }) => (
            <article className="content-card" key={product.id}>
              <h2><Link href={`/products/${product.id}`}>{product.title}</Link></h2>
              <p>{formatPrice(product.priceCents)}</p>
              <form action={updateWishlistAction}>
                <input type="hidden" name="productId" value={product.id} />
                <input type="hidden" name="intent" value="remove" />
                <input type="hidden" name="source" value="wishlist" />
                <button className="text-button" type="submit">Remove from wishlist</button>
              </form>
            </article>
          ))}
        </div>
      )}
      <p><Link className="text-link" href="/products">Browse products →</Link></p>
    </section>
  );
}
