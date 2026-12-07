export function optimizeImage(url, width = 600) {
  if (!url || !/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//i.test(url)) return url;
  return url.replace("/upload/", `/upload/w_${width},q_auto,f_auto/`);
}
