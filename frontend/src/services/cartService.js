import api from "./api";

export const cartService = {
  get: () => api.get("/cart").then((res) => res.data),
  addItem: (payload) => api.post("/cart/items", payload).then((res) => res.data),
  updateItem: (itemId, quantity) => api.patch(`/cart/items/${itemId}`, { quantity }).then((res) => res.data),
  removeItem: (itemId) => api.delete(`/cart/items/${itemId}`).then((res) => res.data),
  clear: () => api.delete("/cart").then((res) => res.data),
};