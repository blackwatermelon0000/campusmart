import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeading, ProductGrid } from "@/components/marketplace";
import { getCataloguePage, getPublicCategories, getPublicCategory } from "@/lib/catalogue";

type Props = { params: Promise<{ path: string[] }> };

export const revalidate = 60;

export async function generateStaticParams() {
  const categories = await getPublicCategories();
  return categories.map(({ path }) => ({ path: path.split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path } = await params;
  const category = await getPublicCategory(path.join("/"));
  return { title: category?.name ?? "Category" };
}

export default async function CategoryPage({ params }: Props) {
  const { path } = await params;
  const categoryPath = path.join("/");
  const [category, results] = await Promise.all([
    getPublicCategory(categoryPath),
    getCataloguePage({ category: categoryPath, sort: "newest", pageSize: 12 }),
  ]);
  if (!category) notFound();

  return (
    <section className="page-shell">
      <PageHeading
        title={category.name}
        intro={`${results.total} listing${results.total === 1 ? "" : "s"} shared by your campus community.`}
      />
      <ProductGrid products={results.products} />
      {results.total > results.products.length && (
        <Link
          className="button-secondary"
          href={`/products?category=${encodeURIComponent(categoryPath)}`}
        >
          Browse all {results.total} listings
        </Link>
      )}
    </section>
  );
}
