export function SkeletonGrid() {
  return (
    <div className="skeleton-grid" aria-label="Loading content" role="status">
      <span className="skeleton" />
      <span className="skeleton" />
      <span className="skeleton" />
    </div>
  );
}
