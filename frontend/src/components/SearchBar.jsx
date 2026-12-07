import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useDebouncedValue from "../hooks/useDebouncedValue";
import { productService } from "../services/productService";
import ProductPhoto from "./ProductPhoto";

// Debounced search-as-you-type. Enter (or clicking a suggestion) navigates to
// the full results page — this box only ever shows a short preview.
export default function SearchBar({ className = "" }) {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const boxRef = useRef(null);
  const debounced = useDebouncedValue(text, 250);

  useEffect(() => {
    if (!debounced.trim()) return; // nothing to fetch; visibleSuggestions below handles hiding stale results
    let cancelled = false;
    productService
      .suggestions(debounced)
      .then((res) => !cancelled && setSuggestions(res.data))
      .catch(() => !cancelled && setSuggestions([]));
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  // Derived, not stored: as soon as the box is cleared, suggestions disappear
  // immediately without waiting for an effect to run and reset state.
  const visibleSuggestions = debounced.trim() ? suggestions : [];

  useEffect(() => {
    const onClickOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const goToResults = (query) => {
    setOpen(false);
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : "/products");
  };

  const goToProduct = (slug) => {
    setOpen(false);
    setText("");
    navigate(`/products/${slug}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, visibleSuggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && activeIndex >= 0 && visibleSuggestions[activeIndex]) goToProduct(visibleSuggestions[activeIndex].slug);
      else goToResults(text);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <input
        type="search"
        role="combobox"
        aria-label="Search products"
        aria-autocomplete="list"
        aria-expanded={open && visibleSuggestions.length > 0}
        aria-controls="search-suggestions"
        aria-activedescendant={open && visibleSuggestions[activeIndex] ? "search-suggestion-" + activeIndex : undefined}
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

      {open && visibleSuggestions.length > 0 && (
        <ul id="search-suggestions" role="listbox" className="search-menu surface">
          {visibleSuggestions.map((p, i) => (
            <li key={p._id} id={"search-suggestion-" + i} role="option" aria-selected={i === activeIndex}>
              <button
                type="button"
                onClick={() => goToProduct(p.slug)}
                onMouseEnter={() => setActiveIndex(i)}
                className="search-option w-full flex items-center gap-2 px-3 py-2 text-left text-sm"
              >
                {p.images?.[0]?.url && (
                  <ProductPhoto src={p.images[0].url} width={60} compact className="w-8 h-8 object-cover rounded" />
                )}
                <span className="text-gray-800">{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}