import api from "./api";

export const productService = {
  // params: { page, limit, category, search, sort, brand, minPrice, maxPrice, minRating, hasDiscount, inStock }
  list: (params) => api.get("/products", { params }).then((res) => res.data),
  get: (idOrSlug) => api.get(`/products/${idOrSlug}`).then((res) => res.data),
  facets: (params) => api.get("/products/facets", { params }).then((res) => res.data),
  suggestions: (q) => api.get("/products/suggestions", { params: { q } }).then((res) => res.data),
};