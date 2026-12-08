import { useState } from "react";
import api from "../services/api";
import useApi from "../hooks/useApi";
import useDocumentTitle from "../hooks/useDocumentTitle";
import ErrorState from "../components/ErrorState";
import LoadingSkeleton from "../components/LoadingSkeleton";

const resources = {
  products: { title: "Products", list: "/products/admin/list", name: "product" },
  categories: { title: "Categories", list: "/categories/admin/list", name: "category" },
  coupons: { title: "Coupons", list: "/coupons", name: "coupon" },
};
const inputClass = "field block w-full mt-1";

function Field({ name, label, value, type = "text", required = false, min, max, minLength, step }) {
  return (
    <label>
      {label}
      <input className={inputClass} name={name} type={type} defaultValue={value} required={required}
        min={min} max={max} minLength={minLength} step={step} />
    </label>
  );
}

function localDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function CouponFields({ item, editing }) {
  const [type, setType] = useState(item.type ?? "percentage");
  const percentage = type === "percentage";

  return (
    <>
      {!editing && <Field name="code" label="Coupon code (at least 3 characters)" minLength={3} required />}
      <label>
        Discount type
        <select className={inputClass} name="type" value={type} onChange={(event) => setType(event.target.value)}>
          <option value="percentage">Percentage</option>
          <option value="fixed">Fixed amount (₹)</option>
        </select>
      </label>
      <Field name="value" label={percentage ? "Percentage off (up to 100%)" : "Amount off (₹)"}
        value={item.value} type="number" step="0.01" min="0.01" max={percentage ? 100 : undefined} required />
      <Field name="minOrderValue" label="Minimum order amount (₹, optional)" value={item.minOrderValue} type="number" step="0.01" min="0" />
      {percentage && (
        <Field name="maxDiscount" label="Maximum discount amount (₹, optional)" value={item.maxDiscount} type="number" step="0.01" min="0.01" />
      )}
      <Field name="usageLimit" label="Usage limit (optional)" value={item.usageLimit} type="number" min="1" step="1" />
      <Field name="expiresAt" label="Expires at (local time)" value={localDateTime(item.expiresAt)} type="datetime-local" required />
    </>
  );
}

async function uploadImages(input) {
  const body = new FormData();
  for (const file of input.files) body.append("images", file);
  const response = await api.post("/upload/images", body);
  return response.data.data;
}

function CatalogForm({ section, item, categories, onCancel, onSaved }) {
  const [action, setAction] = useState({ pending: false, error: "" });
  const [upload, setUpload] = useState(null);
  const [variants, setVariants] = useState(() => (item.variants ?? []).map((variant) => ({ ...variant, key: variant._id })));
  const editing = Boolean(item._id);

  function updateVariant(key, name, value) {
    setVariants((current) => current.map((variant) => variant.key === key ? { ...variant, [name]: value } : variant));
  }

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const field = (name) => values.get(name);
    const number = (name) => field(name) ? Number(field(name)) : undefined;
    const path = "/" + section + (editing ? "/" + item._id : "");
    setAction({ pending: true, error: "" });
    try {
      let payload;
      if (section === "coupons") {
        const code = editing ? undefined : (field("code") ?? "").trim().toUpperCase();
        const type = field("type");
        const expiresAt = new Date(field("expiresAt") || "");
        const blankLimit = editing ? null : undefined;
        if (!editing && code.length < 3) throw new Error("Coupon code must be at least 3 characters after trimming");
        if (Number.isNaN(expiresAt.getTime())) throw new Error("Enter a valid expiry date and time");
        payload = {
          code, type, value: number("value"), expiresAt: expiresAt.toISOString(),
          minOrderValue: number("minOrderValue") ?? 0,
          maxDiscount: (type === "percentage" ? number("maxDiscount") : undefined) ?? blankLimit,
          usageLimit: number("usageLimit") ?? blankLimit,
        };
      } else {
        const imageInput = form.elements.namedItem("images");
        let images = upload;
        if (!images && imageInput.files.length) {
          if (imageInput.files.length > 6) throw new Error("Choose at most six images");
          images = await uploadImages(imageInput);
          setUpload(images);
        }
        payload = { name: field("name") };
        if (section === "products") {
          Object.assign(payload, {
            sku: field("sku"), category: field("category"), description: field("description"), brand: field("brand"),
            price: number("price"), discountPrice: number("discountPrice") ?? (editing ? null : undefined),
            stock: number("stock") ?? 0, images: images ?? (editing ? undefined : []),
            variants: variants.map(({ _id, type, value, stock, priceModifier }) => ({
              _id, type, value, stock: Number(stock), priceModifier: Number(priceModifier),
            })),
          });
        } else {
          payload.image = images?.[0];
          payload.parent = field("parent") || (editing ? null : undefined);
        }
      }
      await (editing ? api.patch(path, payload) : api.post(path, payload));
      onSaved();
    } catch (err) {
      setAction({ pending: false, error: err.validationErrors?.join(" · ") || err.message });
    }
  }

  return (
    <form onSubmit={submit} className="surface panel max-w-2xl space-y-4">
      <h2 className="section-title">{editing ? "Edit " : "Add "}{resources[section].name}</h2>
      <fieldset disabled={action.pending} className="space-y-3">
        {section !== "coupons" && (
          <>
            <Field name="name" label="Name" value={item.name} required />
            <label>{section === "products" ? "Replace product images" : "Category image"}
              <input type="file" className={inputClass} name="images" accept="image/*" multiple={section === "products"}
                required={section === "products" && !editing && !upload} onChange={() => setUpload(null)} />
            </label>
          </>
        )}
        {section === "products" && (
          <>
            <Field name="sku" label="SKU" value={item.sku} required />
            <label>Category
              <select className={inputClass} name="category" defaultValue={item.category?._id ?? ""} required>
                <option value="">Select a category</option>
                {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
              </select>
            </label>
            <Field name="brand" label="Brand" value={item.brand} />
            <label>Description<textarea className={inputClass} name="description" minLength={10} defaultValue={item.description} required /></label>
            <div className="grid sm:grid-cols-3 gap-3">
              <Field name="price" label="Price" value={item.price} type="number" min="0.01" step="0.01" required />
              <Field name="discountPrice" label="Sale price" value={item.discountPrice} type="number" min="0.01" step="0.01" />
              <Field name="stock" label="Base stock" value={item.stock ?? 0} type="number" min="0" required />
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">Variants</h3>
              {variants.map((variant) => (
                <div key={variant.key} className="surface grid sm:grid-cols-2 gap-3 p-3 bg-gray-50">
                  <label>Type<input className={inputClass} required value={variant.type} onChange={(e) => updateVariant(variant.key, "type", e.target.value)} /></label>
                  <label>Value<input className={inputClass} required value={variant.value} onChange={(e) => updateVariant(variant.key, "value", e.target.value)} /></label>
                  <label>Stock<input className={inputClass} type="number" min="0" required value={variant.stock} onChange={(e) => updateVariant(variant.key, "stock", e.target.value)} /></label>
                  <label>Price adjustment<input className={inputClass} type="number" step="0.01" required value={variant.priceModifier} onChange={(e) => updateVariant(variant.key, "priceModifier", e.target.value)} /></label>
                  <button type="button" className="text-link danger-link text-left" onClick={() => setVariants((current) => current.filter((entry) => entry.key !== variant.key))}>Remove variant</button>
                </div>
              ))}
              <button type="button" className="button" onClick={() => setVariants((current) => [...current, { key: crypto.randomUUID(), type: "", value: "", stock: 0, priceModifier: 0 }])}>Add variant</button>
            </div>
          </>
        )}
        {section === "categories" && (
          <label>Parent category
            <select className={inputClass} name="parent" defaultValue={item.parent?._id ?? item.parent ?? ""}>
              <option value="">None</option>
              {categories.filter((category) => category._id !== item._id).map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
            </select>
          </label>
        )}
        {section === "coupons" && <CouponFields item={item} editing={editing} />}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <button className="button button-primary" disabled={action.pending}>{action.pending ? "Saving…" : "Save"}</button>
        <button type="button" className="button" onClick={onCancel} disabled={action.pending}>Cancel</button>
      </div>
      {action.error && <p role="alert" className="text-sm text-red-700">{action.error}</p>}
    </form>
  );
}

export default function AdminCatalog({ section }) {
  const { title, list, name } = resources[section];
  useDocumentTitle(title + " | Admin");
  const [page, setPage] = useState(1);
  const [item, setItem] = useState(null);
  const [action, setAction] = useState({ pending: false, error: "" });
  const { data, loading, error, reload } = useApi(() => api.get(list, { params: { page } }).then((res) => res.data), [list, page]);
  const categories = useApi(async () => {
    if (section === "coupons") return [];
    const records = [];
    let page = 1;
    let total;
    do {
      const { data } = await api.get("/categories/admin/list", { params: { page, limit: 100 } });
      records.push(...data.data);
      total = data.meta.totalPages;
      page++;
    } while (page <= total);
    return records;
  }, [section]);

  function reloadCatalog() {
    setItem(null);
    reload();
    if (section === "categories") categories.reload();
  }

  async function change(record, remove) {
    if (remove && !window.confirm("Delete " + (record.name || record.code) + "?")) return;
    setAction({ pending: true, error: "" });
    const path = "/" + section + "/" + record._id;
    try {
      if (remove) await api.delete(path);
      else await api.patch(path + "/toggle-active");
      setAction({ pending: false, error: "" });
      reloadCatalog();
    } catch (err) {
      setAction({ pending: false, error: err.message });
    }
  }

  return (
    <section className="admin-page space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{title}</h1>
        <button className="button button-primary" onClick={() => setItem({})} disabled={Boolean(item) || categories.loading || Boolean(categories.error)}>Add {name}</button>
      </div>
      {categories.error && <ErrorState message={categories.error} onRetry={categories.reload} />}
      {item && <CatalogForm section={section} item={item} categories={categories.data ?? []} onSaved={reloadCatalog} onCancel={() => setItem(null)} />}
      {loading && <LoadingSkeleton label={"Loading " + title.toLowerCase() + "…"} className="surface panel" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {action.error && <p role="alert" className="text-sm text-red-700">{action.error}</p>}
      {data?.data.length === 0 && <p className="surface state-panel">No {section} found.</p>}
      <ul className="surface record-list">
        {data?.data.map((record) => (
          <li key={record._id}>
            <div><p className="font-semibold">{record.name || record.code}</p><p className="text-sm text-gray-600">{record.isActive ? "Active" : "Inactive"}</p></div>
            <div className="flex flex-wrap gap-2">
              <button className="button" disabled={Boolean(item) || categories.loading || Boolean(categories.error)} onClick={() => setItem(record)}>Edit</button>
              <button className="button" disabled={action.pending || Boolean(item)} onClick={() => change(record, false)}>{record.isActive ? "Deactivate" : "Activate"}</button>
              <button className="button danger-link" disabled={action.pending || Boolean(item)} onClick={() => change(record, true)}>Delete</button>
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
