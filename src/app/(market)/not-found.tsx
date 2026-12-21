import Link from "next/link";

export default function MarketNotFound() {
  return (
    <section className="page-shell">
      <h1 className="page-title">We could not find that page</h1>
      <p className="page-intro">The listing may have been removed or the address may be wrong.</p>
      <p><Link className="text-link" href="/products">Browse all products</Link></p>
    </section>
  );
}
