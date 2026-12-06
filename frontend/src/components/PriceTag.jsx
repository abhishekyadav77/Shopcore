import { formatPrice, discountPercent } from "../utils/format";

// Shows the selling price, and the struck-through original + % off when discounted.
export default function PriceTag({ price, discountPrice, size = "md" }) {
  const off = discountPercent(price, discountPrice);
  const main = size === "lg" ? "text-2xl" : "text-base";

  return (
    <div className="flex items-baseline gap-2 flex-wrap">
      <span className={`${main} font-semibold text-gray-900`}>{formatPrice(off > 0 ? discountPrice : price)}</span>
      {off > 0 && (
        <>
          <span className="text-sm text-gray-600 line-through">{formatPrice(price)}</span>
          <span className="text-sm font-medium text-green-700">{off}% off</span>
        </>
      )}
    </div>
  );
}