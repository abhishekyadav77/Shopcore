// Placeholder with the same shape as ProductCard, shown while data loads so the
// page doesn't jump when real cards arrive.
export default function ProductCardSkeleton() {
  return (
    <div className="surface overflow-hidden" aria-hidden="true">
      <div className="aspect-square skeleton" />
      <div className="product-card-body">
        <div className="h-3 w-1/3 skeleton rounded" />
        <div className="h-4 w-4/5 skeleton rounded" />
        <div className="h-4 w-1/2 skeleton rounded" />
      </div>
    </div>
  );
}