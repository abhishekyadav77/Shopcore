import { useState } from "react";
import ProductPhoto from "./ProductPhoto";

export default function ImageGallery({ images = [], alt }) {
  const [active, setActive] = useState(0);
  const current = images[active] || images[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="surface aspect-square overflow-hidden">
        <ProductPhoto src={current?.url} width={900} alt={alt} className="w-full h-full object-contain" />
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-1">
          {images.map((img, i) => (
            <button
              key={img.publicId}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1} of ${images.length}`}
              aria-current={i === active}
              className={`shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 ${
                i === active ? "border-[var(--accent)]" : "border-transparent hover:border-gray-300"
              }`}
            >
              <ProductPhoto src={img.url} width={120} compact className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
