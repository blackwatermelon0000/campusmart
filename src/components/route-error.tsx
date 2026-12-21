"use client";

export function RouteError({
  reset,
}: {
  reset: () => void;
}) {
  return (
    <section className="content-card" role="alert">
      <h1>We could not load this page</h1>
      <p>Please try again. If the problem continues, come back in a moment.</p>
      <button className="button" onClick={reset} type="button">
        Try again
      </button>
    </section>
  );
}
