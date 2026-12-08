import { Link, Navigate, useSearchParams } from "react-router-dom";
import useApi from "../hooks/useApi";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { productService } from "../services/productService";
import { categoryService } from "../services/categoryService";
import ProductGrid from "../components/ProductGrid";
import Pagination from "../components/Pagination";
import CategoryChips from "../components/CategoryChips";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import SortDropdown from "../components/SortDropdown";
import FilterSidebar from "../components/FilterSidebar";

const PAGE_SIZE = 12;
const FILTER_KEYS = ["search", "sort", "brand", "minPrice", "maxPrice", "minRating", "hasDiscount", "inStock"];

// Shared by /products (all) and /category/:slug (one category).
// Every filter/sort/search/page lives in the URL, so refresh, back/forward
// and shared links all reproduce the exact same results.
export default function ProductListing({ categorySlug }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPage = parseInt(searchParams.get("page"), 10);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const filters = Object.fromEntries(FILTER_KEYS.map((k) => [k, searchParams.get(k) || undefined]));

  const categories = useApi(() => categoryService.list({ limit: 50 }), []);
  const category = useApi(
    () => (categorySlug ? categoryService.get(categorySlug) : Promise.resolve(null)),
    [categorySlug]
  );
  const products = useApi(
    () => productService.list({ page, limit: PAGE_SIZE, category: categorySlug, ...filters }),
    [page, categorySlug, JSON.stringify(filters)]
  );
  const facets = useApi(
    () => productService.facets({ category: categorySlug, search: filters.search }),
    [categorySlug, filters.search]
  );

  const title = categorySlug ? category.data?.data?.name : filters.search ? `Results for "${filters.search}"` : "All products";
  useDocumentTitle(title);

  // Merges `changes` into the URL's query params. Any key set to `undefined`
  // is removed. Changing a filter/sort/search always drops back to page 1 —
  // "page 5 of a brand-new filtered result" would almost always be empty.
  const patchParams = (changes, { resetPage = true } = {}) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value == null || value === "") next.delete(key);
      else next.set(key, value);
    }
    if (resetPage) next.delete("page");
    setSearchParams(next);
  };

  const handlePageChange = (nextPage) => {
    patchParams({ page: nextPage > 1 ? String(nextPage) : undefined }, { resetPage: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (categorySlug && category.error) {
    if (/not found/i.test(category.error)) {
      return (
        <EmptyState title="Category not found" message="It may have been removed or is no longer available."
          action={<Link to="/products" className="button button-primary">Browse all products</Link>} />
      );
    }
    return <ErrorState message={category.error} onRetry={category.reload} />;
  }

  const meta = products.data?.meta;
  if (meta && page > Math.max(1, meta.totalPages)) {
    const next = new URLSearchParams(searchParams);
    if (meta.totalPages > 1) next.set("page", meta.totalPages);
    else next.delete("page");
    return <Navigate to={{ search: next.toString() }} replace />;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="catalog-heading surface panel">
        <h1 className="page-title break-words">{title || "Products"}</h1>
        {category.data?.data?.description && <p className="catalog-description">{category.data.data.description}</p>}
      </header>

      <CategoryChips categories={categories.data?.data} />

      <div className="grid md:grid-cols-[14rem_minmax(0,1fr)] items-start gap-5">
        <FilterSidebar
          filters={filters}
          onChange={(changes) => patchParams(changes)}
          facets={facets.data?.data}
          loadingFacets={facets.loading}
        />

        <div className="flex flex-col gap-4 min-w-0">
          <div className="surface catalog-toolbar">
            <span className="text-sm text-gray-700" role="status">
              {meta && !products.loading ? meta.total + (meta.total === 1 ? " product" : " products") : "Products"}
            </span>
            <SortDropdown value={filters.sort} onChange={(sort) => patchParams({ sort })} />
          </div>

          <ProductGrid
            products={products.data?.data}
            loading={products.loading}
            error={products.error}
            onRetry={products.reload}
            skeletonCount={PAGE_SIZE}
            emptyMessage={
              filters.search
                ? "Try a different search term or clear your filters."
                : categorySlug
                ? "This category has no products yet."
                : "No products have been added yet."
            }
          />

          {meta && !products.loading && (
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={handlePageChange} />
          )}
        </div>
      </div>
    </div>
  );
}
