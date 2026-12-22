import { ProductGrid, PageHeading } from "@/components/marketplace";
import {
  getCatalogueCursorPage,
  getPublicCategories,
} from "@/lib/catalogue";
import Link from "next/link";

type SearchParams = Promise<{
  q?: string;
  category?: string;
  min?: string;
  max?: string;
  sort?: string;
  page?: string;
  after?: string;
  before?: string;
}>;

export const revalidate = 60;
const pageSize = 12;

function readNonNegativeInteger(value?: string): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : undefined;
}

function buildPageUrl(
  cursor: string,
  direction: "after" | "before",
  page: number,
  params: Awaited<SearchParams>,
): string {
  const pageParams = new URLSearchParams();
  for (const key of ["q", "category", "min", "max", "sort"] as const) {
    const value = params[key];
    if (value) pageParams.set(key, value);
  }
  pageParams.set("page", String(page));
  pageParams.set(direction, cursor);
  return `/products?${pageParams.toString()}`;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").slice(0, 100);
  const category = params.category ?? "";
  const minimum = readNonNegativeInteger(params.min);
  const maximum = readNonNegativeInteger(params.max);
  const sort =
    params.sort === "price-asc" || params.sort === "price-desc"
      ? params.sort
      : "name";
  const requestedPage = readNonNegativeInteger(params.page) ?? 1;
  const pageOptions = {
    query,
    category,
    minimumCents: (minimum ?? 0) * 100,
    maximumCents: maximum === undefined ? null : maximum * 100,
    sort,
    pageSize,
  } as const;
  const direction = params.before ? "before" : "after";
  const cursor = params.before ?? params.after ?? null;
  const [results, categories] = await Promise.all([
    getCatalogueCursorPage({ ...pageOptions, cursor, direction }),
    getPublicCategories(),
  ]);
  const fallbackResults = results
    ? null
    : await getCatalogueCursorPage({ ...pageOptions, cursor: null });
  const pageResults = results ?? fallbackResults;
  if (!pageResults) {
    throw new Error("The catalogue page could not be loaded.");
  }
  const pageCount = Math.max(1, Math.ceil(pageResults.total / pageSize));
  const currentPage = results
    ? Math.min(Math.max(1, requestedPage), pageCount)
    : 1;

  return (
    <section className="page-shell">
      <PageHeading
        title={query ? `Results for “${query}”` : "Explore the marketplace"}
        intro={`${pageResults.total} campus listing${pageResults.total === 1 ? "" : "s"} to browse.`}
      />
      {!results && cursor && (
        <p role="status">That page changed. Showing the first page instead.</p>
      )}
      <form className="toolbar" action="/products">
        {query && <input type="hidden" name="q" value={query} />}
        <label>
          Category{" "}
          <select name="category" defaultValue={category ?? ""}>
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.path} value={item.path}>{item.name}</option>
            ))}
          </select>
        </label>
        <label>
          Min price (PKR){" "}
          <input
            type="number"
            name="min"
            min="0"
            step="1"
            defaultValue={params.min ?? ""}
          />
        </label>
        <label>
          Max price (PKR){" "}
          <input
            type="number"
            name="max"
            min="0"
            step="1"
            defaultValue={params.max ?? ""}
          />
        </label>
        <label>
          Sort{" "}
          <select name="sort" defaultValue={params.sort ?? ""}>
            <option value="">Name</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
        <button className="button" type="submit">Apply</button>
      </form>
      <ProductGrid products={pageResults.products} />
      {pageCount > 1 && (
        <nav className="pagination" aria-label="Product pages">
          {pageResults.hasPrevious && pageResults.previousCursor && (
            <Link
              href={buildPageUrl(
                pageResults.previousCursor,
                "before",
                currentPage - 1,
                params,
              )}
            >
              Previous
            </Link>
          )}
          <span>Page {currentPage} of {pageCount}</span>
          {pageResults.hasNext && pageResults.nextCursor && (
            <Link
              href={buildPageUrl(
                pageResults.nextCursor,
                "after",
                currentPage + 1,
                params,
              )}
            >
              Next
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
