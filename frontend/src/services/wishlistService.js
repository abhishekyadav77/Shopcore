import api from "./api";

export const wishlistService = {
  get: () => api.get("/wishlist").then((res) => res.data),
  addItem: (productId) => api.post("/wishlist/items", { productId }).then((res) => res.data),
  removeItem: (productId) => api.delete(`/wishlist/items/${productId}`).then((res) => res.data),
  moveToCart: (productId, variantId) =>
    api.post(`/wishlist/items/${productId}/move-to-cart`, variantId ? { variantId } : {}).then((res) => res.data),
};