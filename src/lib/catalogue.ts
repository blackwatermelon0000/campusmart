import { unstable_cache } from "next/cache";
import {
  Prisma,
  ProductStatus,
  VendorStatus,
} from "@/generated/prisma/client";
import type { Product } from "@/lib/products";
import { prisma } from "@/lib/prisma";

const publicProductSelect = {
  id: true,
  title: true,
  description: true,
  priceCents: true,
  stock: true,
  category: { select: { name: true, path: true } },
  vendor: { select: { name: true, slug: true } },
  images: { select: { url: true }, orderBy: { position: "asc" }, take: 1 },
  reviews: { select: { rating: true } },
} satisfies Prisma.ProductSelect;

type PublicProductRecord = Prisma.ProductGetPayload<{
  select: typeof publicProductSelect;
}>;

function toProduct(record: PublicProductRecord): Product {
  const imageByCategory: Record<string, string> = {
    arts: "/products/crafts.svg",
    books: "/products/books.svg",
    services: "/products/services.svg",
    stationery: "/products/stationery.svg",
  };
  const rating =
    record.reviews.length === 0
      ? 0
      : Number(
          (
            record.reviews.reduce((total, review) => total + review.rating, 0) /
            record.reviews.length
          ).toFixed(1),
        );

  return {
    id: record.id,
    title: record.title,
    description: record.description,
    category: record.category.name,
    categoryPath: record.category.path,
    priceCents: record.priceCents,
    stock: record.stock,
    rating,
    vendorName: record.vendor.name,
    vendorSlug: record.vendor.slug,
    image:
      record.images[0]?.url ??
      imageByCategory[record.category.path.split("/")[0]] ??
      "/products/books.svg",
  };
}

export function publicProductWhere(
  query: string,
  category: string,
  minimumCents: number,
  maximumCents: number | null,
): Prisma.ProductWhereInput {
  const conditions: Prisma.ProductWhereInput[] = [
    { status: ProductStatus.PUBLISHED },
    { vendor: { status: VendorStatus.APPROVED } },
  ];

  if (query) {
    conditions.push({
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
        {
          vendor: {
            is: { name: { contains: query, mode: "insensitive" } },
          },
        },
      ],
    });
  }

  if (category) {
    conditions.push({
      OR: [
        { category: { is: { path: category } } },
        { category: { is: { path: { startsWith: `${category}/` } } } },
      ],
    });
  }

  if (minimumCents > 0 || maximumCents !== null) {
    conditions.push({
      priceCents: {
        ...(minimumCents > 0 ? { gte: minimumCents } : {}),
        ...(maximumCents !== null ? { lte: maximumCents } : {}),
      },
    });
  }

  return { AND: conditions };
}

type ProductSort = "name" | "price-asc" | "price-desc" | "newest";

const getCachedCataloguePage = unstable_cache(
  async (
    query: string,
    category: string,
    minimumCents: number,
    maximumCents: number | null,
    sort: ProductSort,
    page: number,
    pageSize: number,
  ) => {
    const where = publicProductWhere(query, category, minimumCents, maximumCents);
    const orderBy: Prisma.ProductOrderByWithRelationInput[] =
      sort === "price-asc"
        ? [{ priceCents: "asc" }, { id: "asc" }]
        : sort === "price-desc"
          ? [{ priceCents: "desc" }, { id: "asc" }]
          : sort === "newest"
            ? [{ createdAt: "desc" }, { id: "desc" }]
            : [{ title: "asc" }, { id: "asc" }];

    const total = await prisma.product.count({ where });
    const records = await prisma.product.findMany({
      where,
      select: publicProductSelect,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return { products: records.map(toProduct), total };
  },
  ["campusmart-public-catalogue-v1"],
  { revalidate: 60, tags: ["products", "catalogue", "vendors", "categories"] },
);

export function getCataloguePage({
  query = "",
  category = "",
  minimumCents = 0,
  maximumCents = null,
  sort = "name",
  page = 1,
  pageSize = 12,
}: {
  query?: string;
  category?: string;
  minimumCents?: number;
  maximumCents?: number | null;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
} = {}) {
  return getCachedCataloguePage(
    query,
    category,
    minimumCents,
    maximumCents,
    sort,
    page,
    pageSize,
  );
}

const getCachedProduct = unstable_cache(
  async (id: string) => {
    const record = await prisma.product.findFirst({
      where: {
        id,
        status: ProductStatus.PUBLISHED,
        vendor: { status: VendorStatus.APPROVED },
      },
      select: publicProductSelect,
    });
    return record ? toProduct(record) : null;
  },
  ["campusmart-public-product-v1"],
  { revalidate: 60, tags: ["products"] },
);

export function getPublicProduct(id: string) {
  return getCachedProduct(id);
}

const getCachedCategories = unstable_cache(
  () =>
    prisma.category.findMany({
      orderBy: { path: "asc" },
      select: { name: true, path: true },
    }),
  ["campusmart-public-categories-v1"],
  { revalidate: 60, tags: ["categories"] },
);

export function getPublicCategories() {
  return getCachedCategories();
}

const getCachedCategoryPaths = unstable_cache(
  () => prisma.category.findMany({ select: { path: true }, orderBy: { path: "asc" } }),
  ["campusmart-public-category-paths-v1"],
  { revalidate: 60, tags: ["categories"] },
);

export function getPublicCategoryPaths() {
  return getCachedCategoryPaths();
}

const getCachedCategory = unstable_cache(
  (path: string) =>
    prisma.category.findUnique({
      where: { path },
      select: { name: true, path: true },
    }),
  ["campusmart-public-category-v1"],
  { revalidate: 60, tags: ["categories"] },
);

export function getPublicCategory(path: string) {
  return getCachedCategory(path);
}

const getCachedVendors = unstable_cache(
  () =>
    prisma.vendor.findMany({
      where: {
        status: VendorStatus.APPROVED,
        products: { some: { status: ProductStatus.PUBLISHED } },
      },
      select: { name: true, slug: true },
      orderBy: { name: "asc" },
    }),
  ["campusmart-public-vendors-v1"],
  { revalidate: 60, tags: ["vendors"] },
);

export function getPublicVendors() {
  return getCachedVendors();
}

const getCachedVendorSlugs = unstable_cache(
  () =>
    prisma.vendor.findMany({
      where: {
        status: VendorStatus.APPROVED,
        products: { some: { status: ProductStatus.PUBLISHED } },
      },
      select: { slug: true },
      orderBy: { slug: "asc" },
    }),
  ["campusmart-public-vendor-slugs-v1"],
  { revalidate: 60, tags: ["vendors"] },
);

export function getPublicVendorSlugs() {
  return getCachedVendorSlugs();
}

const getCachedVendor = unstable_cache(
  async (slug: string) => {
    const vendor = await prisma.vendor.findFirst({
      where: { slug, status: VendorStatus.APPROVED },
      select: {
        name: true,
        slug: true,
        description: true,
        products: {
          where: { status: ProductStatus.PUBLISHED },
          select: publicProductSelect,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        },
      },
    });
    if (!vendor) return null;

    return {
      name: vendor.name,
      slug: vendor.slug,
      description: vendor.description,
      listings: vendor.products.map(toProduct),
    };
  },
  ["campusmart-public-vendor-v1"],
  { revalidate: 60, tags: ["products", "vendors"] },
);

export function getPublicVendor(slug: string) {
  return getCachedVendor(slug);
}

const getCachedProductIds = unstable_cache(
  () =>
    prisma.product.findMany({
      where: {
        status: ProductStatus.PUBLISHED,
        vendor: { status: VendorStatus.APPROVED },
      },
      select: { id: true, updatedAt: true },
      orderBy: { id: "asc" },
    }),
  ["campusmart-public-product-ids-v1"],
  { revalidate: 3600, tags: ["products"] },
);

export function getPublicProductIds() {
  return getCachedProductIds();
}

const getCachedProductReviews = unstable_cache(
  async (productId: string) =>
    prisma.review.findMany({
      where: {
        productId,
        product: {
          status: ProductStatus.PUBLISHED,
          vendor: { status: VendorStatus.APPROVED },
        },
      },
      select: {
        rating: true,
        body: true,
        createdAt: true,
        user: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ["campusmart-public-product-reviews-v1"],
  { revalidate: 60, tags: ["products", "reviews"] },
);

export function getPublicProductReviews(productId: string) {
  return getCachedProductReviews(productId);
}

const getCachedProductsAfterCursor = unstable_cache(
  async (query: string, category: string, cursor: string | null) => {
    const where = publicProductWhere(query, category, 0, null);
    if (cursor) {
      const cursorProduct = await prisma.product.findFirst({
        where: { ...where, id: cursor },
        select: { id: true },
      });
      if (!cursorProduct) return null;
    }

    const records = await prisma.product.findMany({
      where,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      select: publicProductSelect,
      orderBy: { id: "asc" },
      take: 6,
    });
    return records.map(toProduct);
  },
  ["campusmart-public-product-search-v1"],
  { revalidate: 60, tags: ["products", "catalogue"] },
);

export function getPublicProductsAfterCursor(
  query: string,
  category: string,
  cursor: string | null,
) {
  return getCachedProductsAfterCursor(query, category, cursor);
}
