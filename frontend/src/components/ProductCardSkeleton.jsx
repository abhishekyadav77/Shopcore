// Placeholder with the same shape as ProductCard, shown while data loads so the
// page doesn't jump when real cards arrive.
export default function ProductCardSkeleton() {
  return (
    <div className="surface overflow-hidden motion-safe:animate-pulse" aria-hidden="true">
      <div className="aspect-square bg-gray-200" />
      <div className="p-3 flex flex-col gap-2">
        <div className="h-3 w-1/3 bg-gray-200 rounded" />
        <div className="h-4 w-4/5 bg-gray-200 rounded" />
        <div className="h-4 w-1/2 bg-gray-200 rounded" />
      </div>
    </div>
  );
}