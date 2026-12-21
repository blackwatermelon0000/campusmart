import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/marketplace";

const articles = [
  {
    path: "orders/refunds",
    title: "Reservations and refunds",
    text: "CampusMart reservations help buyers and sellers agree on a campus pickup. If plans change, contact the seller and agree on a cancellation before meeting.",
  },
  {
    path: "selling/getting-started",
    title: "Getting started as a vendor",
    text: "Student vendors can prepare a short shop description, choose a clear name and list items with accurate prices and stock.",
  },
];

type Props = { params: Promise<{ slug?: string[] }> };

export function generateStaticParams() {
  return [
    { slug: [] },
    ...articles.map((article) => ({ slug: article.path.split("/") })),
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((item) => item.path === (slug ?? []).join("/"));
  return { title: article?.title ?? "Help centre" };
}

export default async function HelpPage({ params }: Props) {
  const { slug } = await params;
  const requestedPath = (slug ?? []).join("/");
  const article = articles.find((item) => item.path === requestedPath);

  if (slug && !article) {
    notFound();
  }

  return (
    <section className="page-shell">
      {article ? (
        <>
          <PageHeading title={article.title} intro={article.text} />
          <Link className="text-link" href="/help">← All help topics</Link>
        </>
      ) : (
        <>
          <PageHeading
            title="How can we help?"
            intro="Quick answers for browsing, reservations and selling on campus."
          />
          <HelpLinks />
        </>
      )}
    </section>
  );
}

function HelpLinks() {
  return (
    <div className="category-grid">
      {articles.map((article) => (
        <Link className="category-card" href={`/help/${article.path}`} key={article.path}>
          <span className="category-icon" aria-hidden="true">💬</span>
          <span><strong>{article.title}</strong><small>Read this help article</small></span>
        </Link>
      ))}
    </div>
  );
}
