import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductReviews } from "./_components/product-reviews";
import { submitReviewAction } from "./_components/actions";
import { StockBadge } from "@/components/stock-badge";
import { SkeletonGrid } from "@/components/skeleton-grid";
import { reserveProductAction } from "@/app/(buyer)/account/actions";
import { updateWishlistAction } from "@/app/(buyer)/account/wishlist/actions";
import { UserRole } from "@/generated/prisma/client";
import { getPublicProduct } from "@/lib/catalogue";
import { formatPrice } from "@/lib/products";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export const revalidate = 60;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ reserve?: string; wishlist?: string; review?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getPublicProduct(id);
  if (!product) return { title: "Product not found" };

  return {
    title: product.title,
    description: product.description,
    openGraph: { images: [product.image] },
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [product, user] = await Promise.all([getPublicProduct(id), getCurrentUser()]);
  if (!product) notFound();
  const savedItem =
    user?.role === UserRole.BUYER
      ? await prisma.wishlistItem.findUnique({
          where: {
            userId_productId: { userId: user.id, productId: product.id },
          },
          select: { productId: true },
        })
      : null;
  const reservationMessage =
    query.reserve === "unavailable"
      ? "There is not enough stock to complete that reservation. Please check the available quantity."
      : query.reserve === "invalid"
        ? "Choose a valid quantity before reserving."
        : null;
  const wishlistMessage =
    query.wishlist === "saved"
      ? "Product saved to your wishlist."
      : query.wishlist === "removed"
        ? "Product removed from your wishlist."
        : query.wishlist === "unavailable"
          ? "This product is no longer available to save."
          : null;
  const reviewMessage =
    query.review === "submitted"
      ? "Your review has been saved."
      : query.review === "not-eligible"
        ? "You can review this product after a completed order."
        : query.review === "unavailable"
          ? "This product is no longer available for review."
          : query.review === "invalid"
            ? "Enter a rating from 1 to 5 and a review between 10 and 1,000 characters."
            : null;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.image,
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: (product.priceCents / 100).toFixed(2),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <section className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <div className="product-detail">
        <div className="detail-image">
          <Image
            src={product.image}
            alt={product.title}
            fill
            priority
            sizes="(max-width: 600px) 100vw, 50vw"
          />
        </div>
        <div className="detail-copy">
          <Link className="text-link" href={`/vendors/${product.vendorSlug}`}>
            {product.vendorName}
          </Link>
          <h1>{product.title}</h1>
          <span className="rating">
            {product.rating > 0 ? `★ ${product.rating}` : "No reviews yet"} · {product.category}
          </span>
          <p>{product.description}</p>
          <div className="detail-price">{formatPrice(product.priceCents)}</div>
          <StockBadge productId={product.id} initialStock={product.stock} />
          {reservationMessage && (
            <p className="auth-error" role="alert">{reservationMessage}</p>
          )}
          <form action={reserveProductAction} className="reservation-form">
            <input type="hidden" name="productId" value={product.id} />
            <label>
              Quantity
              <input
                className="form-control"
                type="number"
                name="quantity"
                min="1"
                max={Math.min(product.stock, 99)}
                defaultValue="1"
                required
                disabled={product.stock < 1}
              />
            </label>
            <button className="button" type="submit" disabled={product.stock < 1}>
              {product.stock > 0 ? "Reserve item" : "Out of stock"}
            </button>
          </form>
          {wishlistMessage && <p role="status">{wishlistMessage}</p>}
          {user?.role === UserRole.BUYER && (
            <form action={updateWishlistAction} className="wishlist-action">
              <input type="hidden" name="productId" value={product.id} />
              <input type="hidden" name="intent" value={savedItem ? "remove" : "save"} />
              <input type="hidden" name="source" value="product" />
              <button className="text-button" type="submit">
                {savedItem ? "Remove from wishlist" : "Save to wishlist"}
              </button>
            </form>
          )}
          {user?.role === UserRole.BUYER && (
            <form action={submitReviewAction} className="review-form">
              <h2>Write a review</h2>
              <p className="page-intro">Reviews are available after a completed order.</p>
              <input type="hidden" name="productId" value={product.id} />
              <label>
                Rating
                <select className="form-control" name="rating" defaultValue="5">
                  <option value="5">5 stars</option>
                  <option value="4">4 stars</option>
                  <option value="3">3 stars</option>
                  <option value="2">2 stars</option>
                  <option value="1">1 star</option>
                </select>
              </label>
              <label>
                Your review
                <textarea className="form-control" name="body" minLength={10} maxLength={1000} rows={4} required />
              </label>
              <button className="button" type="submit">Submit review</button>
            </form>
          )}
          {reviewMessage && (
            <p
              className={query.review === "submitted" ? undefined : "auth-error"}
              role={query.review === "submitted" ? "status" : "alert"}
            >
              {reviewMessage}
            </p>
          )}
        </div>
      </div>
      <Suspense fallback={<div className="reviews"><SkeletonGrid /></div>}>
        <ProductReviews productId={product.id} />
      </Suspense>
    </section>
  );
}
