"use client";

import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("CampusMart application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main className="auth-wrap">
          <section className="auth-card">
            <h1>Something went wrong</h1>
            <p>The page could not load. Please try again.</p>
            <button className="button" onClick={reset} type="button">Try again</button>
          </section>
        </main>
      </body>
    </html>
  );
}
