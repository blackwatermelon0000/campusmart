import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/products";

export function ProductCard({
  product,
  eagerImage = false,
}: {
  product: Product;
  eagerImage?: boolean;
}) {
  return (
    <article className="product-card">
      <Link
        className="product-image"
        href={`/products/${product.id}`}
        aria-label={`View ${product.title}`}
      >
        <Image
          src={product.image}
          alt=""
          fill
          loading={eagerImage ? "eager" : "lazy"}
          sizes="(max-width: 600px) 45vw, (max-width: 850px) 40vw, 260px"
        />
      </Link>
      <div className="product-info">
        <Link className="vendor-name" href={`/vendors/${product.vendorSlug}`}>
          {product.vendorName}
        </Link>
        <h3>
          <Link href={`/products/${product.id}`}>{product.title}</Link>
        </h3>
        <div className="product-meta">
          <span className="price">{formatPrice(product.priceCents)}</span>
          <span className="rating" aria-label={product.rating > 0 ? `${product.rating} out of 5 stars` : "No reviews"}>
            {product.rating > 0 ? `★ ${product.rating}` : "No reviews"}
          </span>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="content-card">
        <h2>No products found</h2>
        <p>Try a different search or browse all campus listings.</p>
        <Link className="text-link" href="/products">
          View all products
        </Link>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          eagerImage={index === 0}
        />
      ))}
    </div>
  );
}

export function PageHeading({
  title,
  intro,
}: {
  title: string;
  intro: string;
}) {
  return (
    <header className="page-header">
      <h1 className="page-title">{title}</h1>
      <p className="page-intro">{intro}</p>
    </header>
  );
}

export function EmptyState({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div className="content-card">
      <h2>{title}</h2>
      <p>{message}</p>
    </div>
  );
}
