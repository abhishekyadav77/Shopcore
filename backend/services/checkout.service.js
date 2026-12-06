const { createHash } = require("node:crypto");
const User = require("../models/User");
const Coupon = require("../models/Coupon");
const ApiError = require("../utils/ApiError");
const cartService = require("./cart.service");

// Flat rules for now — the kind of thing that would eventually move to an
// admin-configurable settings document, but hardcoding it here keeps that
// migration simple later (one place to replace, not scattered constants).
const FREE_SHIPPING_THRESHOLD = 999;
const FLAT_SHIPPING_FEE = 49;
const TAX_RATE = 0.18; // 18% GST, flat

// Looks up and validates a coupon against the given subtotal, using the
// Coupon model's own isValidForOrder()/calculateDiscount() (Phase 2) so
// there's exactly one rulebook for what makes a coupon valid.
//
// Deliberately does NOT throw on an invalid/missing code — an invalid coupon
// shouldn't break the whole quote. It returns a couponError string instead,
// so the rest of the order summary (minus any discount) still renders.
//
// usedCount is NOT incremented here — this quote is a non-binding preview,
// recalculated fresh every time. Usage is only ever counted at actual order
// creation (Phase 13), the one place a coupon is really "spent".
async function resolveCoupon(couponCode, subtotal, session) {
  if (!couponCode) return { discount: 0, appliedCode: null, couponError: null };

  const coupon = await Coupon.findOne({ code: couponCode.trim().toUpperCase() }).session(session);
  if (!coupon) return { discount: 0, appliedCode: null, couponError: "Coupon code not found" };

  const { valid, reason } = coupon.isValidForOrder(subtotal);
  if (!valid) return { discount: 0, appliedCode: null, couponError: reason };

  return { discount: coupon.calculateDiscount(subtotal), appliedCode: coupon.code, couponError: null };
}

// This quote is NOT a binding price lock — it's recalculated from scratch
// again at actual payment time (Phase 12), using the same live cart/stock
// rules. Nothing computed here is ever trusted as-is from a later request.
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