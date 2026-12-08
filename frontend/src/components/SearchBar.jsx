import { useEffect, useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import useDebouncedValue from "../hooks/useDebouncedValue";
import { productService } from "../services/productService";
import ProductPhoto from "./ProductPhoto";

// Debounced search-as-you-type. Enter (or clicking a suggestion) navigates to
// the full results page — this box only ever shows a short preview.
export default function SearchBar({ className = "", initialQuery = "" }) {
  const navigate = useNavigate();
  const listId = useId();
  const [text, setText] = useState(initialQuery);
  const [result, setResult] = useState(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const query = text.trim();
  const debounced = useDebouncedValue(query, 250);

  useEffect(() => {
    if (!open || !query || query !== debounced) return;
    let cancelled = false;
    productService
      .suggestions(query)
      .then((res) => !cancelled && setResult({ query, items: res.data }))
      .catch(() => !cancelled && setResult({ query, items: [] }));
    return () => {
      cancelled = true;
    };
  }, [debounced, open, query]);

  const suggestions = open && result?.query === query ? result.items : [];
  const activeSuggestion = suggestions[activeIndex];

  useEffect(() => {
    if (activeSuggestion) {
      document.getElementById(`${listId}-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, activeSuggestion, listId]);

  function closeSuggestions() {
    setOpen(false);
    setActiveIndex(-1);
  }

  const goToResults = (event) => {
    event.preventDefault();
    closeSuggestions();
    setText(query);
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : "/products");
  };

  const goToProduct = (slug) => {
    closeSuggestions();
    navigate(`/products/${slug}`);
  };

  const handleKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp" && suggestions.length) {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter" && activeSuggestion) {
      e.preventDefault();
      goToProduct(activeSuggestion.slug);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      closeSuggestions();
    }
  };

  return (
    <form
      role="search"
      aria-label="Product catalog"
      className={`relative ${className}`}
      onSubmit={goToResults}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeSuggestions();
      }}
    >
      <input
        type="search"
        role="combobox"
        aria-label="Search products"
        aria-autocomplete="list"
        aria-expanded={suggestions.length > 0}
        aria-controls={suggestions.length ? listId : undefined}
        aria-activedescendant={activeSuggestion ? `${listId}-${activeIndex}` : undefined}
        autoComplete="off"
        enterKeyHint="search"
        placeholder="Search products…"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        className="field search-field w-full"
      />
      <button type="submit" className="search-submit" aria-label="Show search results" />

      {suggestions.length > 0 && (
        <ul id={listId} role="listbox" aria-label="Product suggestions" className="search-menu surface">
          {suggestions.map((p, i) => (
            <li
              key={p._id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => goToProduct(p.slug)}
              className="search-option flex items-center gap-2 px-3 py-2 text-sm"
            >
              {p.images?.[0]?.url && (
                <ProductPhoto src={p.images[0].url} width={60} compact className="size-8 shrink-0 rounded object-cover" />
              )}
              <span className="text-gray-800 break-words min-w-0">{p.name}</span>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
