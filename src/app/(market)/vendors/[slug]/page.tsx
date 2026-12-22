import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeading, ProductGrid } from "@/components/marketplace";
import { getPublicVendor, getPublicVendorSlugs } from "@/lib/catalogue";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const vendors = await getPublicVendorSlugs();
  return vendors.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const vendor = await getPublicVendor(slug);
  if (!vendor) return { title: "Vendor not found" };
  return {
    title: vendor.name,
    description: `Browse products from ${vendor.name} on CampusMart.`,
    openGraph: {
      images: [vendor.listings[0]?.image ?? "/products/books.svg"],
    },
  };
}

export default async function VendorPage({ params }: Props) {
  const { slug } = await params;
  const vendor = await getPublicVendor(slug);
  if (!vendor) notFound();

  return (
    <section className="page-shell">
      <div className="vendor-banner">
        <p className="eyebrow">Campus vendor</p>
        <h1>{vendor.name}</h1>
        <p className="page-intro">{vendor.description}</p>
      </div>
      <PageHeading title="Available listings" intro="Products shared by this vendor." />
      <ProductGrid products={vendor.listings} />
    </section>
  );
}
