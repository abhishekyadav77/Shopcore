import { formatPrice } from "../utils/format";

// Pure display of a checkout quote's price breakdown. `quote` is the exact
// shape returned by POST /api/checkout/quote — every number here comes
// straight from the server, nothing is computed client-side.
export default function OrderSummary({ quote }) {
  const freeShippingGap = quote.freeShippingThreshold - quote.subtotal;

  return (
    <div className="flex flex-col gap-2 text-sm">
      <div className="flex justify-between gap-3 text-gray-600">
        <span>Subtotal</span>
        <span>{formatPrice(quote.subtotal)}</span>
      </div>
      {quote.discount > 0 && (
        <div className="flex justify-between gap-3 text-green-700">
          <span>Discount{quote.couponCode ? ` (${quote.couponCode})` : ""}</span>
          <span>−{formatPrice(quote.discount)}</span>
        </div>
      )}
      <div className="flex justify-between gap-3 text-gray-600">
        <span>Tax</span>
        <span>{formatPrice(quote.tax)}</span>
      </div>
      <div className="flex justify-between gap-3 text-gray-600">
        <span>Shipping</span>
        <span>{quote.shippingCost === 0 ? "Free" : formatPrice(quote.shippingCost)}</span>
      </div>

      {quote.shippingCost > 0 && freeShippingGap > 0 && (
        <p className="text-xs text-gray-600">Add {formatPrice(freeShippingGap)} more for free shipping.</p>
      )}

      <div className="flex justify-between gap-3 font-semibold text-gray-900 pt-2 border-t border-gray-200">
        <span>Total</span>
        <span>{formatPrice(quote.total)}</span>
      </div>
    </div>
  );
}