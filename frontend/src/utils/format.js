const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatPrice = (amount) => inr.format(amount ?? 0);

// The price a customer pays before any variant adjustment.
export const effectivePrice = (product) => product.discountPrice ?? product.price;

export function discountPercent(price, discountPrice) {
  if (discountPrice == null || price <= 0 || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

// A product with variants is sold out only when EVERY variant is; without
// variants, the product's own stock decides.
export function isOutOfStock(product) {
  if (product.variants?.length > 0) return product.variants.every((v) => v.stock <= 0);
  return product.stock <= 0;
}