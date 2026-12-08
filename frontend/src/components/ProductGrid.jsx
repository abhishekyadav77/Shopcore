import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";

const GRID = "catalog-grid";

// One component owns all four states (loading / error / empty / data) so every
// product listing in the app behaves the same way.
export default function ProductGrid({ products, loading, error, onRetry, skeletonCount = 8, emptyMessage }) {
  if (loading) {
    return (
      <div className={GRID} role="status">
        <span className="sr-only">Loading products…</span>
        {Array.from({ length: skeletonCount }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  if (!products || products.length === 0) {
    return <EmptyState title="No products found" message={emptyMessage || "Check back soon."} />;
  }

  return (
    <div className={GRID}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}