import { useState } from "react";

// Controlled text input + Apply button. Deliberately NOT wired to refetch on
// every keystroke — the parent only refetches the quote when `onApply` fires
// (button click or Enter), same reasoning as the price-range filter in
// FilterSidebar: typing shouldn't trigger a network request per character.
export default function CouponInput({ appliedCode, couponError, loading, onApply, onRemove }) {
  const [text, setText] = useState("");

  if (appliedCode) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm bg-green-50 border border-green-200 rounded-md px-3 py-2">
        <span className="text-green-800">
          Coupon <strong>{appliedCode}</strong> applied
        </span>
        <button type="button" onClick={onRemove} disabled={loading} aria-label="Remove coupon" className="text-green-800 underline disabled:opacity-50">
          Remove
        </button>
      </div>
    );
  }

  const handleApply = (event) => {
    event.preventDefault();
    if (!loading && text.trim()) onApply(text.trim());
  };

  return (
    <form onSubmit={handleApply} className="flex flex-col gap-1">
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Coupon code"
          aria-describedby={couponError ? "coupon-error" : undefined}
          placeholder="Coupon code"
          disabled={loading}
          className="field flex-1 uppercase placeholder:normal-case disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={loading || !text.trim()}
          className="button"
        >
          Apply
        </button>
      </div>
      {couponError && <p id="coupon-error" role="alert" className="text-xs text-red-600">{couponError}</p>}
    </form>
  );
}
