import { useState } from "react";
import api from "../services/api";
import useApi from "../hooks/useApi";
import useDocumentTitle from "../hooks/useDocumentTitle";
import ErrorState from "../components/ErrorState";
import { formatPrice } from "../utils/format";

const progression = ["Confirmed", "Processing", "Packed", "Shipped", "Out for Delivery", "Delivered"];

export function Dashboard() {
  useDocumentTitle("Admin dashboard");
  const { data, error, loading, reload } = useApi(() => api.get("/admin/dashboard").then((res) => res.data.data));
  if (loading) return <p role="status">Loading dashboard…</p>;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return (
    <section className="admin-page">
      <h1 className="page-title mb-5">Dashboard</h1>
      <dl className="metric-grid">
        {Object.entries({ Products: data.products, Customers: data.customers, Orders: data.orders, Revenue: formatPrice(data.revenue) }).map(([label, value]) => (
          <div key={label} className="surface panel"><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </section>
  );
}

const resources = {
  orders: { title: "Orders", path: "/admin/orders" },
  customers: { title: "Customers", path: "/admin/customers" },
  reviews: { title: "Reviews", path: "/reviews/admin" },
};

function listActions(section, item) {
  switch (section) {
    case "orders": {
      const current = progression.indexOf(item.status);
      const next = current < 0 ? null : progression[current + 1];
      const actions = next ? [[next, "/status", { status: next }]] : [];
      if (item.paymentMethod === "cod" && ["Pending", "Confirmed", "Processing"].includes(item.status)) {
        actions.push(["Cancel order", "/status", { status: "Cancelled" }]);
      }
      return actions;
    }
    case "customers": {
      const disabled = item.status === "disabled";
      return [[disabled ? "Enable" : "Disable", "/status", { status: disabled ? "active" : "disabled" }]];
    }
    case "reviews":
      return [[item.isVisible ? "Hide" : "Show", "", { isVisible: !item.isVisible }]];
  }
}

export function AdminRecords({ section }) {
  const { title, path } = resources[section];
  useDocumentTitle(title + " | Admin");
  const [page, setPage] = useState(1);
  const [action, setAction] = useState({ pending: false, error: "" });
  const { data, loading, error, reload } = useApi(() => api.get(path, { params: { page } }).then((res) => res.data), [path, page]);

  async function update(id, suffix, payload) {
    setAction({ pending: true, error: "" });
    try {
      await api.patch(path + "/" + id + suffix, payload);
      setAction({ pending: false, error: "" });
      reload();
    } catch (err) {
      setAction({ pending: false, error: err.message });
    }
  }

  return (
    <section className="admin-page space-y-4">
      <h1 className="page-title">{title}</h1>
      {loading && <p role="status">Loading…</p>}
      {error && <ErrorState message={error} onRetry={reload} />}
      {action.error && <p role="alert" className="text-red-700">{action.error}</p>}
      {data?.data.length === 0 && <p className="surface state-panel">No {section} found.</p>}
      <ul className="surface record-list">
        {data?.data.map((item) => (
          <li key={item._id}>
            {section === "orders" && (
              <details>
                <summary className="font-semibold">{item._id.slice(-8).toUpperCase()} · {item.user?.name} · {item.status} · {formatPrice(item.total)}</summary>
                <p className="text-sm text-gray-600 mt-2">{item.paymentMethod} · {item.paymentStatus}</p>
                <p className="text-sm text-gray-600">{item.shippingAddress.addressLine1}, {item.shippingAddress.city}, {item.shippingAddress.postalCode}</p>
                <ul>{item.items.map((line) => <li key={String(line.product) + (line.variantId ?? line.variant ?? "")}>{line.name} {line.variant} × {line.quantity}</li>)}</ul>
              </details>
            )}
            {section === "customers" && <span>{item.name} · {item.email} · {item.status}</span>}
            {section === "reviews" && <div><p>{item.product?.name} · {item.user?.name} · {item.rating}/5</p><p>{item.comment}</p></div>}
            <div className="flex flex-wrap gap-2">
              {listActions(section, item).map(([label, suffix, payload]) => (
                <button key={label} className="button" disabled={action.pending} onClick={() => update(item._id, suffix, payload)}>{label}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <div className="flex gap-4">
        {page > 1 && <button className="text-link" onClick={() => setPage(page - 1)}>Previous page</button>}
        {page < data?.meta?.totalPages && <button className="text-link" onClick={() => setPage(page + 1)}>Next page</button>}
      </div>
    </section>
  );
}
