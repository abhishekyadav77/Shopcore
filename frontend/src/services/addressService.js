import api from "./api";

export const addressService = {
  list: () => api.get("/users/addresses").then((res) => res.data),
  add: (data) => api.post("/users/addresses", data).then((res) => res.data),
  update: (addressId, data) => api.patch(`/users/addresses/${addressId}`, data).then((res) => res.data),
  remove: (addressId) => api.delete(`/users/addresses/${addressId}`).then((res) => res.data),
  setDefault: (addressId) => api.patch(`/users/addresses/${addressId}/default`).then((res) => res.data),
};