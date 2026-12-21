import { SkeletonGrid } from "@/components/skeleton-grid";

export default function Loading() {
  return (
    <section className="page-shell" aria-label="Loading marketplace">
      <div className="skeleton" style={{ minHeight: 72, marginBottom: 20 }} />
      <SkeletonGrid />
    </section>
  );
}
