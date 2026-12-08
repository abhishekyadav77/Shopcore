// Controlled numeric stepper. `max` disables + at the stock ceiling instead of
// silently clamping, so the user sees WHY they can't add more.
export default function QuantityStepper({ value, onChange, max, min = 1, disabled = false }) {
  return (
    <div className="inline-flex items-center border border-gray-300 bg-[var(--surface)] rounded-md">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
        className="size-10 sm:size-8 flex items-center justify-center text-gray-600 disabled:opacity-30"
      >
        −
      </button>
      <span className="w-8 text-center text-sm" aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max ?? Infinity, value + 1))}
        disabled={disabled || (max != null && value >= max)}
        aria-label="Increase quantity"
        className="size-10 sm:size-8 flex items-center justify-center text-gray-600 disabled:opacity-30"
      >
        +
      </button>
    </div>
  );
}