const OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
  { value: "popularity", label: "Popularity" },
];

export default function SortDropdown({ value, onChange }) {
  return (
    <label className="flex flex-wrap items-center gap-2 text-sm text-gray-600 min-w-0">
      Sort by
      <select
        value={value || "newest"}
        onChange={(e) => onChange(e.target.value)}
        className="field max-w-full"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}