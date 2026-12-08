import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCart } from "../store/cartSlice";
import useDocumentTitle from "../hooks/useDocumentTitle";
import CartLineItem from "../components/CartLineItem";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import { formatPrice } from "../utils/format";

function CartSkeleton() {
  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-4 surface panel" role="status">
      <span className="sr-only">Loading cart…</span>
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex gap-4 py-4 border-b border-gray-200">
          <div className="w-20 h-20 skeleton rounded-md" />
          <div className="flex-1 flex flex-col gap-2 justify-center">
            <div className="h-4 w-1/2 skeleton rounded" />
            <div className="h-4 w-1/4 skeleton rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Cart() {
  useDocumentTitle("Cart");
  const dispatch = useDispatch();
  const { cart, status, error, pendingItemIds } = useSelector((state) => state.cart);

  // App.jsx fetches the cart once the user is known, but this page can't
  // assume that's already happened (a direct deep link to /cart, or a
  // refresh landing here first) — "idle" means never fetched, so fetch now.
  useEffect(() => {
    if (status === "idle") dispatch(fetchCart());
  }, [status, dispatch]);

  if ((status === "loading" || status === "idle") && !cart) return <CartSkeleton />;
  if (status === "failed" && !cart) return <ErrorState message={error} onRetry={() => dispatch(fetchCart())} />;

  const items = cart?.items || [];
  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        message="Browse products and add something you like."
        action={<Link to="/products" className="button button-primary">Browse products</Link>}
      />
    );
  }

  const unavailableCount = items.filter((i) => !i.isAvailable).length;

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-5">
      <h1 className="page-title">Your cart</h1>

      {unavailableCount > 0 && (
        <p className="text-sm bg-amber-50 text-amber-800 border border-amber-200 rounded-md px-3 py-2">
          {unavailableCount} item{unavailableCount > 1 ? "s" : ""} in your cart {unavailableCount > 1 ? "are" : "is"} no longer
          available and won't be included in your total.
        </p>
      )}

      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="surface panel divide-y divide-gray-200">
          {items.map((item) => (
            <CartLineItem key={item._id} item={item} isPending={pendingItemIds.includes(item._id)} />
          ))}
        </div>

        <aside className="surface panel flex flex-col gap-3">
          <h2 className="section-title">Cart summary</h2>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal ({cart.itemCount} item{cart.itemCount === 1 ? "" : "s"})</span>
            <span className="font-medium text-gray-900">{formatPrice(cart.subtotal)}</span>
          </div>
          <p className="text-xs text-gray-600">Tax and shipping calculated at checkout.</p>
          <Link
            to="/checkout"
            aria-disabled={unavailableCount > 0}
            onClick={(e) => unavailableCount > 0 && e.preventDefault()}
            className={`button button-primary w-full ${
              unavailableCount > 0 ? "pointer-events-none" : ""
            }`}
          >
            Checkout
          </Link>
          {unavailableCount > 0 && (
            <p className="text-xs text-red-600 text-center">Remove unavailable items before checking out.</p>
          )}
        </aside>
      </div>
    </div>
  );
}