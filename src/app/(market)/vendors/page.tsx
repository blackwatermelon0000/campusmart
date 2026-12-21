import Link from "next/link";
import { PageHeading } from "@/components/marketplace";
import { getPublicVendors } from "@/lib/catalogue";

export default async function VendorsPage() {
  const vendors = await getPublicVendors();

  return (
    <section className="page-shell">
      <PageHeading
        title="Meet campus vendors"
        intro="Shop from student groups, small student-run shops and individual sellers."
      />
      <div className="category-grid">
        {vendors.map((vendor) => (
          <Link className="category-card" href={`/vendors/${vendor.slug}`} key={vendor.slug}>
            <span className="category-icon" aria-hidden="true">🏪</span>
            <span>
              <strong>{vendor.name}</strong>
              <small>Student-run campus vendor</small>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
