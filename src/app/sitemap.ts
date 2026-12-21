import type { MetadataRoute } from "next";
import { getPublicProductIds } from "@/lib/catalogue";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getPublicProductIds();
  return [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/products`, changeFrequency: "hourly", priority: 0.9 },
    ...products.map((product) => ({
      url: `${siteUrl}/products/${product.id}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
      lastModified: product.updatedAt,
    })),
  ];
}
