import Image from "next/image";
import type { ProductStatus } from "@/generated/prisma/client";
import {
  maximumProductImageBytes,
  maximumProductImages,
} from "@/lib/product-images";

type CategoryOption = { id: string; name: string };
type ProductValues = {
  id: string;
  title: string;
  description: string;
  priceCents: number;
  stock: number;
  categoryId: string;
  status: ProductStatus;
  images: Array<{ id: string; url: string; position: number }>;
};

export function ProductForm({
  action,
  categories,
  product,
  submitLabel,
  error,
}: {
  action: (formData: FormData) => Promise<void>;
  categories: CategoryOption[];
  product?: ProductValues;
  submitLabel: string;
  error?: string;
}) {
  const imageCount = product?.images.length ?? 0;

  return (
    <form action={action} className="vendor-product-form">
      {product && (
        <>
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="expectedStock" value={product.stock} />
        </>
      )}
      {error && <p className="auth-error" role="alert">{error}</p>}
      <label>
        Product name
        <input
          className="form-control"
          name="title"
          required
          minLength={3}
          maxLength={100}
          defaultValue={product?.title}
        />
      </label>
      <label>
        Description
        <textarea
          className="form-control"
          name="description"
          maxLength={2000}
          rows={4}
          defaultValue={product?.description}
        />
      </label>
      <label>
        Price (PKR)
        <input
          className="form-control"
          name="price"
          type="number"
          min="0.01"
          max="1000000"
          step="0.01"
          required
          defaultValue={product ? (product.priceCents / 100).toFixed(2) : ""}
        />
      </label>
      <label>
        Stock quantity
        <input
          className="form-control"
          name="stock"
          type="number"
          min="0"
          max="10000"
          step="1"
          required
          defaultValue={product?.stock ?? 0}
        />
      </label>
      <label>
        Category
        <select
          className="form-control"
          name="categoryId"
          required
          defaultValue={product?.categoryId ?? ""}
        >
          <option value="" disabled>Choose a category</option>
          {categories.map((category) => (
            <option value={category.id} key={category.id}>{category.name}</option>
          ))}
        </select>
      </label>
      {product && product.images.length > 0 && (
        <div>
          <span>Current images</span>
          <div className="vendor-image-preview">
            {product.images.map((image, index) => (
              <Image
                key={image.id}
                src={image.url}
                alt={`${product.title} image ${index + 1}`}
                width={80}
                height={80}
              />
            ))}
          </div>
        </div>
      )}
      <label>
        Product images (optional)
        <input
          className="form-control"
          name="images"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={imageCount >= maximumProductImages}
        />
        <span className="page-intro">
          {imageCount} of {maximumProductImages} uploaded. JPEG, PNG, or WebP; up to{" "}
          {maximumProductImageBytes / (1024 * 1024)} MB per image.
        </span>
      </label>
      {product && (
        <label>
          Listing status
          <select className="form-control" name="status" defaultValue={product.status.toLowerCase()}>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </label>
      )}
      <button className="button" type="submit">{submitLabel}</button>
    </form>
  );
}

export function productFormError(code?: string): string | undefined {
  if (code === "category") return "Choose a valid product category.";
  if (code === "invalid") return "Check the product details and try again.";
  if (code === "conflict") return "This product changed while you were editing. Review the latest values and try again.";
  if (code === "image-limit") return `A product can have up to ${maximumProductImages} images.`;
  if (code === "images") return "Use JPEG, PNG, or WebP images no larger than 5 MB each.";
  return undefined;
}
