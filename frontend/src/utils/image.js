// Cloudinary can resize/compress on the fly by inserting a transformation into
// the delivery URL. w_<n> = width, q_auto = smart quality, f_auto = best format
// (WebP/AVIF where supported). A 400px card no longer downloads a 4000px original.
export function optimizeImage(url, width = 600) {
  if (!url || !url.includes("/upload/")) return url;
  return url.replace("/upload/", `/upload/w_${width},q_auto,f_auto/`);
}