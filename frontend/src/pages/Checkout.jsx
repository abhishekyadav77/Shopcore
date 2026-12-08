import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCart } from "../store/cartSlice";
import useApi from "../hooks/useApi";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { checkoutService } from "../services/checkoutService";
import { openRazorpay } from "../services/razorpay";
import AddressSelector from "../components/AddressSelector";
import OrderSummary from "../components/OrderSummary";
import CouponInput from "../components/CouponInput";
import ErrorState from "../components/ErrorState";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { formatPrice } from "../utils/format";

export default function Checkout() {
  useDocumentTitle("Checkout");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const attempt = useRef(null);
  const [method, setMethod] = useState("cod");
  const [confirmation, setConfirmation] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState("");
  const { cart, status: cartStatus, error: cartError } = useSelector((state) => state.cart);
  const user = useSelector((state) => state.auth.user);
  const addresses = user?.addresses || [];

  const addressIds = addresses.map((a) => a._id).join(",");
  const [selectedId, setSelectedId] = useState(() => addresses.find((a) => a.isDefault)?._id || addresses[0]?._id || null);
  const [prevAddressIds, setPrevAddressIds] = useState(addressIds);
  if (addressIds !== prevAddressIds) {
    setPrevAddressIds(addressIds);
    if (!addresses.some((a) => a._id === selectedId)) {
      setSelectedId(addresses.find((a) => a.isDefault)?._id || addresses[0]?._id || null);
    }
  }

  // Only refetches when `appliedCoupon` actually changes — i.e. on Apply/
  // Remove, not on every keystroke in the input (see CouponInput's comment).
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const unavailableCount = cart?.items.filter((item) => !item.isAvailable).length ?? 0;
  const canQuote = Boolean(selectedId && cart?.items.length && unavailableCount === 0);
  const quoteAddress = JSON.stringify(addresses.find((address) => address._id === selectedId));
  const quoteItems = JSON.stringify(cart?.items.map(({ _id, quantity, unitPrice }) => [_id, quantity, unitPrice]));

  const { data, error, loading, reload } = useApi(
    () => (canQuote ? checkoutService.getQuote(selectedId, appliedCoupon || undefined) : Promise.resolve(null)),
    [canQuote ? 1 : 0, selectedId, appliedCoupon, quoteAddress ?? "", quoteItems ?? ""]
  );
  const quote = data?.data;

  async function placeOrder() {
    if ((!quote && !confirmation) || placing) return;
    setPlacing(true);
    setOrderError("");
    let payment = confirmation;
    try {
      let order;
      if (payment) {
        order = await checkoutService.verifyPayment(payment);
      } else {
        const totalPaise = Math.round(quote.total * 100);
        const key = JSON.stringify([method, selectedId, quote.shippingAddress, quote.couponCode, totalPaise, quote.items]);
        if (attempt.current?.key !== key) {
          attempt.current = { key, requestId: crypto.randomUUID() };
        }
        const input = {
          addressId: selectedId,
          couponCode: quote.couponCode || undefined,
          totalPaise,
          requestId: attempt.current.requestId,
        };
        if (method === "razorpay") {
          payment = await openRazorpay(await checkoutService.startPayment(input));
          if (!payment) return;
          setConfirmation(payment);
          order = await checkoutService.verifyPayment(payment);
        } else {
          order = await checkoutService.placeOrder(input);
        }
      }
      navigate("/orders/" + order._id, { replace: true });
      dispatch(fetchCart());
    } catch (err) {
      setOrderError(err.message);
      if (!payment) reload();
    } finally {
      setPlacing(false);
    }
  }

  // Guards come AFTER all hooks above — hooks must run unconditionally every render.
  if (!cart && cartStatus === "failed") {
    return <ErrorState message={cartError} onRetry={() => dispatch(fetchCart())} />;
  }
  if (!cart) return <LoadingSkeleton label="Loading checkout…" className="surface panel max-w-5xl mx-auto" />;
  if (cart.items.length === 0 && !confirmation) {
    return <Navigate to="/cart" replace />;
  }
  if (unavailableCount > 0 && !confirmation) {
    return (
      <div className="surface state-panel max-w-xl mx-auto">
        <h1 className="section-title mb-2">Your cart needs attention</h1>
        <p className="text-sm text-gray-600 mb-4">
          {unavailableCount} item{unavailableCount > 1 ? "s" : ""} in your cart{" "}
          {unavailableCount > 1 ? "are" : "is"} no longer available. Remove or update{" "}
          {unavailableCount > 1 ? "them" : "it"} before checking out.
        </p>
        <Link to="/cart" className="button">Back to cart</Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_20rem] max-w-5xl mx-auto">
      <div className="surface panel">
        <div>
          <h1 className="page-title mb-4">Checkout</h1>
          <h2 className="section-title mb-3">Shipping address</h2>
          <fieldset disabled={placing || Boolean(confirmation)}><AddressSelector selectedId={selectedId} onSelect={setSelectedId} /></fieldset>
        </div>
      </div>

      <aside className="surface panel flex flex-col gap-4">
        <h2 className="section-title">Order summary</h2>

        {!selectedId && <p className="text-sm text-gray-500">Select or add a shipping address to see your total.</p>}
        {selectedId && loading && <LoadingSkeleton label="Calculating order total…" />}
        {selectedId && error && <ErrorState message={error} onRetry={reload} />}

        {selectedId && (
          <CouponInput
            appliedCode={quote?.couponCode}
            couponError={quote?.couponError}
            loading={loading || placing || Boolean(confirmation)}
            onApply={setAppliedCoupon}
            onRemove={() => setAppliedCoupon("")}
          />
        )}
        {quote && <OrderSummary quote={quote} />}

        <label className="field-label">
          Payment method
          <select className="field block w-full mt-1" value={method}
            onChange={(event) => setMethod(event.target.value)} disabled={placing || Boolean(confirmation)}>
            <option value="cod">Cash on delivery</option>
            <option value="razorpay">Pay online with Razorpay</option>
          </select>
        </label>
        <button
          type="button"
          onClick={placeOrder}
          disabled={placing || (!confirmation && (!quote || loading))}
          className="button button-primary w-full"
        >
          {placing ? "Processing…" : confirmation ? "Retry payment confirmation" : quote ? (method === "cod" ? "Place order · " : "Pay ") + formatPrice(quote.total) : "Place order"}
        </button>
        {orderError && <p role="alert" className="text-sm text-red-700">{orderError}</p>}
      </aside>
    </div>
  );
}
