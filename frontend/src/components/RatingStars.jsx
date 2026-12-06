// Read-only star rating. Reviews are written in Phase 15; until then most
// products show "No reviews yet".
export default function RatingStars({ rating = 0, count = 0 }) {
  if (count === 0) return <span className="text-sm text-gray-600">No reviews yet</span>;

  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-1 text-sm" aria-label={`Rated ${rating} out of 5 from ${count} reviews`}>
      <span className="text-amber-500" aria-hidden="true">
        {"★".repeat(rounded)}
        <span className="text-gray-300">{"★".repeat(5 - rounded)}</span>
      </span>
      <span className="text-gray-600">
        {rating.toFixed(1)} ({count})
      </span>
    </div>
  );
}