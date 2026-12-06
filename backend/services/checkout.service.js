const { createHash } = require("node:crypto");
const User = require("../models/User");
const Coupon = require("../models/Coupon");
const ApiError = require("../utils/ApiError");
const cartService = require("./cart.service");

const FREE_SHIPPING_THRESHOLD = 999;
const FLAT_SHIPPING_FEE = 49;
const TAX_RATE = 0.18; // 18% GST, flat

// Return coupon errors with the quote so checkout can still show the total.
// Coupon usage is recorded when an order is created.
async function resolveCoupon(couponCode, subtotal, session) {
  if (!couponCode) return { discount: 0, appliedCode: null, couponError: null };

  const coupon = await Coupon.findOne({ code: couponCode.trim().toUpperCase() }).session(session);
  if (!coupon) return { discount: 0, appliedCode: null, couponError: "Coupon code not found" };

  const { valid, reason } = coupon.isValidForOrder(subtotal);
  if (!valid) return { discount: 0, appliedCode: null, couponError: reason };

  return { discount: coupon.calculateDiscount(subtotal), appliedCode: coupon.code, couponError: null };
}

// Payment and order placement recalculate the quote from the current cart.
async function getQuote(userId, { addressId, couponCode } = {}, session = null) {
  const cart = await cartService.getCart(userId, session);
  if (cart.items.length === 0) throw new ApiError(400, "Your cart is empty");

  const unavailable = cart.items.filter((item) => !item.isAvailable);
  if (unavailable.length > 0) {
    throw new ApiError(400, "Some items in your cart are no longer available. Please update your cart before checking out.");
  }

  const user = await User.findById(userId).session(session);
  const address = user?.addresses.id(addressId);
  if (!address) throw new ApiError(400, "Selected address not found");

  const subtotal = Math.round(cart.subtotal * 100) / 100;
  const { discount, appliedCode, couponError } = await resolveCoupon(couponCode, subtotal, session);

  const discountAmount = Math.round(discount * 100) / 100;
  const taxableAmount = subtotal - discountAmount;
  const tax = Math.round(taxableAmount * TAX_RATE);
  // Shipping is based on the pre-discount subtotal — a coupon doesn't also
  // lower the bar for free shipping.
  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = Math.round((taxableAmount + tax + shippingCost) * 100) / 100;

  return {
    items: cart.items,
    subtotal,
    discount: discountAmount,
    couponCode: appliedCode,
    couponError,
    tax,
    shippingCost,
    total,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    shippingAddress: {
      fullName: address.fullName,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
    },
  };
}

function quoteFingerprint(quote) {
  const lines = quote.items.map((item) => [String(item._id), item.quantity, item.unitPrice]).sort();
  const summary = [lines, quote.shippingAddress, quote.subtotal, quote.discount, quote.couponCode, quote.tax, quote.shippingCost, quote.total];
  return createHash("sha256").update(JSON.stringify(summary)).digest("hex");
}

module.exports = { getQuote, quoteFingerprint, FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_FEE, TAX_RATE };