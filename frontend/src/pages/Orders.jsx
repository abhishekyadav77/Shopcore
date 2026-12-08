import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import useApi from "../hooks/useApi";
import useDocumentTitle from "../hooks/useDocumentTitle";
import api from "../services/api";
import { formatPrice } from "../utils/format";
import ErrorState from "../components/ErrorState";
import LoadingSkeleton from "../components/LoadingSkeleton";
import OrderSummary from "../components/OrderSummary";

export default function Orders() {
  const { id } = useParams();
  useDocumentTitle(id ? "Order details" : "Your orders");
  const path = id ? "/orders/" + id : "/orders";
  const [page, setPage] = useState(1);
  const { data: response, error, loading, reload } = useApi(() => api.get(path, { params: id ? undefined : { page } }).then((res) => res.data), [path, page]);
  const data = response?.data;
  const [action, setAction] = useState({ pending: false, error: "" });

  async function update(suffix) {
    setAction({ pending: true, error: "" });
    try {
      await api.post(path + suffix);
      setAction({ pending: false, error: "" });
      reload();
    } catch (err) {
      setAction({ pending: false, error: err.message });
    }
  }

  if (loading) return <LoadingSkeleton label="Loading orders…" className="surface panel max-w-3xl mx-auto" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!id) {
    return (
      <section className="max-w-3xl mx-auto space-y-4">
        <h1 className="page-title">Your orders</h1>
        {!data.length && <p className="surface state-panel">You haven’t placed an order yet. <Link className="text-link" to="/products">Browse products</Link></p>}
        <ul className="surface record-list">
          {data.map((order) => (
            <li key={order._id}>
              <Link className="flex flex-wrap justify-between gap-2 w-full" to={"/orders/" + order._id}>
                <span className="text-link">Order {order._id.slice(-8).toUpperCase()}</span>
                <span>{order.status} · {formatPrice(order.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-4">
          {page > 1 && <button className="text-link" onClick={() => setPage(page - 1)}>Previous page</button>}
          {page < response?.meta?.totalPages && <button className="text-link" onClick={() => setPage(page + 1)}>Next page</button>}
        </div>
      </section>
    );
  }

  const shipping = data.shippingAddress;
  return (
    <section className="surface panel max-w-3xl mx-auto space-y-6">
      <Link className="text-link text-sm" to="/orders">Your orders</Link>
      <h1 className="page-title">Order {data._id.slice(-8).toUpperCase()}</h1>
      <p>{data.status} · {data.paymentMethod === "cod" ? "Cash on delivery" : "Razorpay"} · {data.paymentStatus}</p>
      <section>
        <h2 className="section-title mb-2">Items</h2>
        <ul className="surface record-list">
          {data.items.map((item) => (
            <li key={String(item.product) + (item.variantId ?? item.variant ?? "")}>
              <span>{item.name}{item.variant && " · " + item.variant} × {item.quantity}</span>
              <span>{formatPrice(item.priceAtPurchase * item.quantity)}</span>
            </li>
          ))}
        </ul>
      </section>
      <OrderSummary quote={data} />
      <section>
        <h2 className="section-title mb-2">Shipping address</h2>
        <p>{shipping.fullName}</p>
        <p>{shipping.addressLine1} {shipping.addressLine2}</p>
        <p>{shipping.city}, {shipping.state} {shipping.postalCode}, {shipping.country}</p>
      </section>
      <section>
        <h2 className="section-title mb-2">Order history</h2>
        <ol>{data.statusHistory.map((entry) => (
          <li key={entry.changedAt + entry.status}>{entry.status} · {new Date(entry.changedAt).toLocaleString()}</li>
        ))}</ol>
      </section>
      {data.paymentMethod === "cod" && ["Pending", "Confirmed", "Processing"].includes(data.status) && (
        <button className="button" type="button" onClick={() => update("/cancel")} disabled={action.pending}>
          {action.pending ? "Cancelling…" : "Cancel order"}
        </button>
      )}
      {data.paymentMethod === "razorpay" && data.paymentStatus === "pending" && (
        <button className="button" type="button"
          onClick={() => update("/reconcile-payment")} disabled={action.pending}>
          {action.pending ? "Checking…" : "Check payment status"}
        </button>
      )}
      {action.error && <p role="alert" className="text-red-700">{action.error}</p>}
    </section>
  );
}
