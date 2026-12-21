import Link from "next/link";
import { Suspense } from "react";
import { MainNavigation, SearchBox } from "@/components/navigation";

export default function MarketLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="CampusMart home">
            <span className="brand-mark" aria-hidden="true">C</span>
            CampusMart
          </Link>
          <Suspense
            fallback={
              <div className="search-form">
                <span aria-hidden="true">⌕</span>
                <span>Search products</span>
              </div>
            }
          >
            <SearchBox />
          </Suspense>
          <MainNavigation />
          <Link className="button header-join" href="/login">
            Sign in
          </Link>
        </div>
      </header>
      <main className="page-width">{children}</main>
      <footer className="site-footer">
        <div className="footer-inner">
          <span>© 2026 CampusMart · Made for campus life</span>
          <div className="footer-links">
            <Link href="/help">Help centre</Link>
            <Link href="/register">Become a vendor</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
