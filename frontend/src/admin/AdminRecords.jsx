import { Link } from "react-router-dom";
import { useState } from "react";
import api from "../services/api";
import useApi from "../hooks/useApi";
import useDocumentTitle from "../hooks/useDocumentTitle";
import ErrorState from "../components/ErrorState";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { formatPrice, isOutOfStock } from "../utils/format";
import ProductPhoto from "../components/ProductPhoto";

const progression = ["Confirmed", "Processing", "Packed", "Shipped", "Out for Delivery", "Delivered"];

function DashboardPanel({ title, to, action, resource, empty, children }) {
  return (
    <section className="surface panel dashboard-panel">
      <header className="dashboard-panel-header">
        <h2 className="section-title">{title}</h2>
        <Link to={to} className="text-link text-sm">{action}</Link>
      </header>
      {resource.loading && <LoadingSkeleton label={"Loading " + title.toLowerCase() + "…"} />}
      {resource.error && <ErrorState message={resource.error} onRetry={resource.reload} />}
      {resource.data?.length === 0 && <p className="dashboard-empty">{empty}</p>}
      {Boolean(resource.data?.length) && <ul className="dashboard-list">{children}</ul>}
    </section>
  );
}

export function Dashboard() {
  useDocumentTitle("Admin dashboard");
  const { data, error, loading, reload } = useApi(() => api.get("/admin/dashboard").then((res) => res.data.data));
  const recentOrders = useApi(() => api.get("/admin/orders", { params: { limit: 4 } }).then((res) => res.data.data));
  const recentProducts = useApi(() => api.get("/products/admin/list", { params: { limit: 4 } }).then((res) => res.data.data));
  if (loading) {
    return (
      <div className="admin-page" role="status">
        <span className="sr-only">Loading dashboard…</span>
        <div className="skeleton h-10 w-40 rounded mb-5" aria-hidden="true" />
        <div className="metric-grid" aria-hidden="true">
          {[1, 2, 3, 4].map((card) => <div key={card} className="skeleton surface metric-card" />)}
        </div>
      </div>
    );
  }
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const metrics = [
    { label: "Products", value: data.products, path: "/admin/products" },
    { label: "Customers", value: data.customers, path: "/admin/customers" },
    { label: "Orders", value: data.orders, path: "/admin/orders" },
    { label: "Revenue", value: formatPrice(data.revenue) },
  ];

  return (
    <section className="admin-page">
      <h1 className="page-title mb-5">Dashboard</h1>
      <dl className="metric-grid">
        {metrics.map(({ label, value, path }) => (
          <div key={label} className="surface panel metric-card">
            <dt>{path ? <Link to={path} className="metric-link">{label} <span aria-hidden="true">→</span></Link> : label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="dashboard-panels">
        <DashboardPanel title="Recent orders" to="/admin/orders" action="View orders" resource={recentOrders} empty="Orders will appear here when customers check out.">
          {recentOrders.data?.map((order) => (
            <li key={order._id}>
              <div>
                <p className="font-semibold">Order {order._id.slice(-6).toUpperCase()}</p>
                <p className="text-sm text-gray-600">{order.user?.name || "Customer"}</p>
              </div>
              <div className="dashboard-order-total">
                <span className="font-semibold">{formatPrice(order.total)}</span>
                <span className="dashboard-status">{order.status}</span>
              </div>
            </li>
          ))}
        </DashboardPanel>
        <DashboardPanel title="Latest products" to="/admin/products" action="Manage products" resource={recentProducts} empty="Add products to start building your catalog.">
          {recentProducts.data?.map((product) => (
            <li key={product._id}>
              <div className="dashboard-product">
                <ProductPhoto src={product.images?.[0]?.url} width={96} compact className="size-12 shrink-0 rounded-md object-contain" />
                <div>
                  <p className="font-semibold line-clamp-2">{product.name}</p>
                  <p className="text-sm text-gray-600">{product.sku}</p>
                </div>
              </div>
              <span className="dashboard-status">
                {!product.isActive ? "Inactive" : isOutOfStock(product) ? "Out of stock" : "In stock"}
              </span>
            </li>
          ))}
        </DashboardPanel>
      </div>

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
      {loading && <LoadingSkeleton label={"Loading " + title.toLowerCase() + "…"} className="surface panel" />}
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
