import Link from "next/link";
import { ProductGrid } from "@/components/marketplace";
import { getCataloguePage, getPublicCategories } from "@/lib/catalogue";

export const revalidate = 60;

const categoryIcons: Record<string, string> = {
  arts: "🎨",
  books: "📚",
  services: "🧑‍🏫",
  stationery: "✏️",
};

export default async function HomePage() {
  const [{ products }, categories] = await Promise.all([
    getCataloguePage({ sort: "newest", pageSize: 4 }),
    getPublicCategories(),
  ]);

  return (
    <div className="page-shell home-page">
      <section className="home-hero">
        <div>
          <p className="eyebrow">Good finds, close by</p>
          <h1>Your campus has a marketplace.</h1>
          <p>
            Find pre-loved books, student-made goods and helpful services from
            people in your university community.
          </p>
          <Link className="button-secondary" href="/products">
            Explore the marketplace
          </Link>
        </div>
        <div className="hero-art" aria-hidden="true">🛍️</div>
      </section>

      <section className="section" aria-labelledby="categories-title">
        <div className="section-heading">
          <div>
            <h2 id="categories-title">Browse by category</h2>
            <p>A little of everything, all around campus.</p>
          </div>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <Link
              className="category-card"
              href={`/categories/${category.path}`}
              key={category.path}
            >
              <span className="category-icon" aria-hidden="true">
                {categoryIcons[category.path.split("/")[0]] ?? "🛍️"}
              </span>
              <span>
                <strong>{category.name}</strong>
                <small>Browse campus listings</small>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="featured-title">
        <div className="section-heading">
          <div>
            <h2 id="featured-title">Picked for campus</h2>
            <p>Student favourites and useful finds.</p>
          </div>
          <Link className="text-link" href="/products">See everything →</Link>
        </div>
        <ProductGrid products={products} />
      </section>
    </div>
  );
}
