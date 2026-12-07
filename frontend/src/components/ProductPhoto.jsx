import { useState } from "react";
import { optimizeImage } from "../utils/image";

export default function ProductPhoto({ src, width, alt = "", className = "", compact = false, lazy = false }) {
  const [failed, setFailed] = useState(null);
  const source = optimizeImage(src, width);

  if (source && source !== failed) {
    return (
      <img
        src={source}
        alt={alt}
        className={className}
        loading={lazy ? "lazy" : undefined}
        onError={() => setFailed(source)}
      />
    );
  }

  return (
    <span className={`product-photo-placeholder ${className}`} role={alt ? "img" : undefined}
      aria-label={alt ? alt + ". Photo unavailable" : undefined}>
      <span className="placeholder-photo-icon" aria-hidden="true">◇</span>
      {!compact && <span>Photo unavailable</span>}
    </span>
  );
}
