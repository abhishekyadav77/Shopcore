import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { updateCartItem, removeCartItem } from "../store/cartSlice";
import { formatPrice } from "../utils/format";
import ProductPhoto from "./ProductPhoto";
import QuantityStepper from "./QuantityStepper";

export default function CartLineItem({ item, isPending }) {
  const dispatch = useDispatch();
  const [localError, setLocalError] = useState(null);
  const image = item.product.images?.[0]?.url;

  const handleQuantityChange = async (quantity) => {
    setLocalError(null);
    try {
      await dispatch(updateCartItem({ itemId: item._id, quantity })).unwrap();
    } catch (err) {
      setLocalError(err);
    }
  };

  const handleRemove = async () => {
    setLocalError(null);
    try {
      await dispatch(removeCartItem(item._id)).unwrap();
    } catch (err) {
      setLocalError(err);
    }
  };

  return (
    <div className={`grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[auto_minmax(0,1fr)_auto] ${!item.isAvailable ? "bg-gray-50" : ""}`}>
      <Link to={`/products/${item.product.slug}`} className="shrink-0">
        <ProductPhoto src={image} width={200} alt={item.product.name} compact className="size-14 sm:size-20 object-cover rounded-md bg-gray-100" />
      </Link>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <Link to={`/products/${item.product.slug}`} className="text-sm font-medium text-gray-900 hover:underline break-words">
          {item.product.name}
        </Link>
        {item.variant && <p className="text-xs text-gray-500">{item.variant.type}: {item.variant.value}</p>}
        <p className="text-sm text-gray-700">{formatPrice(item.unitPrice)}</p>

        {!item.isAvailable && <p className="text-xs text-red-600 font-medium">{item.unavailableReason}</p>}
        {localError && <p role="alert" className="text-xs text-red-600">{localError}</p>}

        <div className="flex flex-wrap items-center gap-3 mt-1">
          {item.isAvailable ? (
            <QuantityStepper value={item.quantity} onChange={handleQuantityChange} max={item.availableStock} disabled={isPending} />
          ) : (
            <span className="text-sm text-gray-500">Qty: {item.quantity}</span>
          )}
          {!item.isAvailable && item.product.isActive && item.availableStock > 0 && (
            <button type="button" onClick={() => handleQuantityChange(item.availableStock)} disabled={isPending} className="button">
              Update to {item.availableStock}
            </button>
          )}
          <button type="button" onClick={handleRemove} disabled={isPending} className="text-link danger-link text-xs disabled:opacity-50">
            Remove
          </button>
        </div>
      </div>

      <div className="col-start-2 text-sm font-semibold text-gray-900 sm:col-start-3 sm:row-start-1">
        {item.isAvailable ? formatPrice(item.lineTotal) : "—"}
      </div>
    </div>
  );
}
