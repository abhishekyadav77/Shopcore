const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percentage", "fixed"], required: true },
    value: { type: Number, required: true, min: 0 },
    minOrderValue: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, default: null, min: 0 }, // only meaningful for type "percentage"
    expiresAt: { type: Date, required: true },
    usageLimit: { type: Number, default: null, min: 1 }, // null = unlimited
    usedCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Centralizes every rule so Phase 11's checkout service calls one method
// instead of re-implementing expiry/limit/minimum checks inline.
couponSchema.methods.isValidForOrder = function isValidForOrder(orderTotal) {
  if (!this.isActive) return { valid: false, reason: "Coupon is not active" };
  if (this.expiresAt < new Date()) return { valid: false, reason: "Coupon has expired" };
  if (this.usageLimit != null && this.usedCount >= this.usageLimit) {
    return { valid: false, reason: "Coupon usage limit reached" };
  }
  if (orderTotal < this.minOrderValue) {
    return { valid: false, reason: `Minimum order value is ${this.minOrderValue}` };
  }
  return { valid: true, reason: null };
};

couponSchema.methods.calculateDiscount = function calculateDiscount(orderTotal) {
  let discount = this.type === "percentage" ? (orderTotal * this.value) / 100 : this.value;
  if (this.type === "percentage" && this.maxDiscount != null) {
    discount = Math.min(discount, this.maxDiscount);
  }
  return Math.min(discount, orderTotal); // never discount more than the order is worth
};

module.exports = mongoose.model("Coupon", couponSchema);
