import api from "./api";

export const checkoutService = {
  startPayment: (input) => api.post("/checkout/payments", input).then((res) => res.data.data),
  verifyPayment: (input) => api.post("/checkout/payments/verify", input).then((res) => res.data.data),
  placeOrder: (input) => api.post("/checkout/orders", input).then((res) => res.data.data),
  getQuote: (addressId, couponCode) =>
    api.post("/checkout/quote", couponCode ? { addressId, couponCode } : { addressId }).then((res) => res.data),
};