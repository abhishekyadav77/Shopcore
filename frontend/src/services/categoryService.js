import api from "./api";

export const categoryService = {
  list: (params) => api.get("/categories", { params }).then((res) => res.data),
  get: (idOrSlug) => api.get(`/categories/${idOrSlug}`).then((res) => res.data),
};