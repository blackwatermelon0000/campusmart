export type Product = {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryPath: string;
  priceCents: number;
  stock: number;
  rating: number;
  vendorName: string;
  vendorSlug: string;
  image: string;
};

export function formatPrice(priceCents: number): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(priceCents / 100);
}
