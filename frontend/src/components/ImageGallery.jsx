import { useState } from "react";
import { optimizeImage } from "../utils/image";

// Large main image + clickable thumbnails. Thumbnails are real <button>s so
// the gallery works with a keyboard and screen readers.
export default function ImageGallery({ images = [], alt }) {
  const [active, setActive] = useState(0);
  const current = images[active] || images[0];

  if (!current) {
    return (
      <div className="surface aspect-square flex items-center justify-center text-gray-600">
        No image
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="surface aspect-square overflow-hidden">
        <img src={optimizeImage(current.url, 900)} alt={alt} className="w-full h-full object-contain" />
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
              <img src={optimizeImage(img.url, 120)} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}