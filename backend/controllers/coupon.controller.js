const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const couponService = require("../services/coupon.service");

const listCoupons = asyncHandler(async (req, res) => {
  const { coupons, meta } = await couponService.listCoupons(req.query);
  success(res, 200, "Coupons fetched", coupons, meta);
});

const getCoupon = asyncHandler(async (req, res) => {
  const coupon = await couponService.getCoupon(req.params.id);
  success(res, 200, "Coupon fetched", coupon);
});

const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await couponService.createCoupon(req.body);
  success(res, 201, "Coupon created", coupon);
});

const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await couponService.updateCoupon(req.params.id, req.body);
  success(res, 200, "Coupon updated", coupon);
});

const deleteCoupon = asyncHandler(async (req, res) => {
  await couponService.deleteCoupon(req.params.id);
  success(res, 200, "Coupon deleted");
});

const toggleActive = asyncHandler(async (req, res) => {
  const coupon = await couponService.toggleActive(req.params.id);
  success(res, 200, `Coupon ${coupon.isActive ? "activated" : "deactivated"}`, coupon);
});

module.exports = { listCoupons, getCoupon, createCoupon, updateCoupon, deleteCoupon, toggleActive };