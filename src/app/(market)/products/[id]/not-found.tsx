import Link from "next/link";

export default function ProductNotFound() {
  return (
    <section className="page-shell">
      <h1 className="page-title">Product not found</h1>
      <p className="page-intro">This listing may have been removed or its link may be incorrect.</p>
      <p><Link className="text-link" href="/products">Return to the catalogue</Link></p>
    </section>
  );
}
