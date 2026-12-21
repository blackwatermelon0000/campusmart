import Link from "next/link";

export default function NotFound() {
  return (
    <main className="auth-wrap">
      <section className="auth-card">
        <h1>Page not found</h1>
        <p>We could not find the page you requested.</p>
        <Link className="button" href="/">Back to CampusMart</Link>
      </section>
    </main>
  );
}
