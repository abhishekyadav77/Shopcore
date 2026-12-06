const Coupon = require("../models/Coupon");
const ApiError = require("../utils/ApiError");
const { getPagination, buildPaginationMeta } = require("../utils/pagination");

async function listCoupons(query) {
  const { page, limit, skip } = getPagination(query);
  const [coupons, total] = await Promise.all([
    Coupon.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    Coupon.countDocuments(),
  ]);
  return { coupons, meta: buildPaginationMeta(page, limit, total) };
}

async function getCoupon(id) {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new ApiError(404, "Coupon not found");
  return coupon;
}

async function createCoupon(data) {
  // Duplicate code is caught by the model's unique index and formatted by
  // the global errorHandler's Mongo-11000 branch — no need to check here too.
  return Coupon.create(data);
}

async function updateCoupon(id, data) {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new ApiError(404, "Coupon not found");
  Object.assign(coupon, data);
  await coupon.save();
  return coupon;
}

async function deleteCoupon(id) {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new ApiError(404, "Coupon not found");
  await coupon.deleteOne();
}

async function toggleActive(id) {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new ApiError(404, "Coupon not found");
  coupon.isActive = !coupon.isActive;
  await coupon.save();
  return coupon;
}

module.exports = { listCoupons, getCoupon, createCoupon, updateCoupon, deleteCoupon, toggleActive };