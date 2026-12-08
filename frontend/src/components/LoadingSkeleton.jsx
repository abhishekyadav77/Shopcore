export default function LoadingSkeleton({ label, lines = 3, className = "" }) {
  return (
    <div role="status" className={`grid gap-3 ${className}`}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} aria-hidden="true" className={`skeleton h-4 rounded ${index === lines - 1 ? "w-2/3" : ""}`} />
      ))}
    </div>
  );
}
