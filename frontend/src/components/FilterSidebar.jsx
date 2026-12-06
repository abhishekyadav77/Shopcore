import { useState } from "react";
import { formatPrice } from "../utils/format";

// Controlled by the parent (ProductListing) via `filters`/`onChange` so the
// URL stays the single source of truth — this component holds local state
// only for the price inputs, which need editing room before being committed
// (so every keystroke doesn't trigger a fetch).
export default function FilterSidebar({ filters, onChange, facets, loadingFacets }) {
  const [expanded, setExpanded] = useState(false);
  const [minPrice, setMinPrice] = useState(filters.minPrice || "");
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice || "");

  // Resync local inputs when the URL changes from OUTSIDE this component
  // (e.g. "Clear all filters"). Adjusting state during render — rather than
  // in a useEffect — is the pattern React recommends for this: it avoids the
  // extra commit-then-rerender an effect would cause.
  const [prevFilterMin, setPrevFilterMin] = useState(filters.minPrice);
  const [prevFilterMax, setPrevFilterMax] = useState(filters.maxPrice);
  if (filters.minPrice !== prevFilterMin) {
    setPrevFilterMin(filters.minPrice);
    setMinPrice(filters.minPrice || "");
  }
  if (filters.maxPrice !== prevFilterMax) {
    setPrevFilterMax(filters.maxPrice);
    setMaxPrice(filters.maxPrice || "");
  }

  const selectedBrands = filters.brand ? filters.brand.split(",") : [];
  const toggleBrand = (brand) => {
    const next = selectedBrands.includes(brand)
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand];
    onChange({ brand: next.length ? next.join(",") : undefined });
  };

  const applyPriceRange = () => onChange({ minPrice: minPrice || undefined, maxPrice: maxPrice || undefined });

  const hasActiveFilters = !!(filters.brand || filters.minPrice || filters.maxPrice || filters.minRating || filters.hasDiscount || filters.inStock);

  return (
    <aside className="surface panel text-sm" aria-label="Product filters">
      <h2 className="section-title mb-4 hidden md:block">Filters</h2>
      <button
        type="button"
        className="button w-full md:hidden"
        aria-expanded={expanded}
        aria-controls="product-filters"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "Hide filters" : "Show filters"}
      </button>
      <div id="product-filters" className={expanded ? "mt-4 flex flex-col gap-5 md:mt-0" : "hidden md:flex md:flex-col md:gap-5"}>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => onChange({ brand: undefined, minPrice: undefined, maxPrice: undefined, minRating: undefined, hasDiscount: undefined, inStock: undefined })}
            className="text-link self-start"
          >
            Clear all filters
          </button>
        )}

        <div>
          <h3 className="font-semibold mb-2">Price</h3>
          {facets && (
            <p className="text-xs text-gray-600 mb-2">
              {formatPrice(facets.priceRange.min)} – {formatPrice(facets.priceRange.max)}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              onBlur={applyPriceRange}
              onKeyDown={(e) => e.key === "Enter" && applyPriceRange()}
              className="field w-full"
              aria-label="Minimum price"
            />
            <input
              type="number"
              min="0"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              onBlur={applyPriceRange}
              onKeyDown={(e) => e.key === "Enter" && applyPriceRange()}
              className="field w-full"
              aria-label="Maximum price"
            />
          </div>
        </div>

        {!loadingFacets && facets?.brands.length > 0 && (
          <div>
            <h3 className="font-semibold mb-2">Brand</h3>
            <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto">
              {facets.brands.map((brand) => (
                <label key={brand} className="flex items-center gap-2">
                  <input type="checkbox" checked={selectedBrands.includes(brand)} onChange={() => toggleBrand(brand)} />
                  <span className="min-w-0 break-words">{brand}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div>
          <h3 className="font-semibold mb-2">Rating</h3>
          <div className="flex flex-col gap-1.5">
            {[4, 3, 2, 1].map((r) => (
              <label key={r} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="minRating"
                  checked={filters.minRating === String(r)}
                  onChange={() => onChange({ minRating: String(r) })}
                />
                {r}★ & up
              </label>
            ))}
            {filters.minRating && (
              <button type="button" onClick={() => onChange({ minRating: undefined })} className="text-link self-start text-xs">
                Clear rating
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={filters.hasDiscount === "true"}
              onChange={(e) => onChange({ hasDiscount: e.target.checked ? "true" : undefined })}
            />
            On discount
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={filters.inStock === "true"}
              onChange={(e) => onChange({ inStock: e.target.checked ? "true" : undefined })}
            />
            In stock only
          </label>
        </div>
      </div>
    </aside>
  );
}
