const express = require("express");
const mongoose = require("mongoose");
const { z } = require("zod");
const protect = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const { getPagination, buildPaginationMeta } = require("../utils/pagination");
const { getProduct } = require("../services/product.service");
const Review = require("../models/Review");
const Order = require("../models/Order");

const router = express.Router();
const reviewSchema = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().trim().max(2000) });

async function listReviews(filter, query) {
  const { page, limit, skip } = getPagination(query);
  const [reviews, total] = await Promise.all([
    Review.find(filter).populate("user", "name").populate("product", "name slug").sort({ createdAt: -1 }).skip(skip).limit(limit),
    Review.countDocuments(filter),
  ]);
  return { reviews, meta: buildPaginationMeta(page, limit, total) };
}

router.get("/admin", protect, authorize("admin"), asyncHandler(async (req, res) => {
  const { reviews, meta } = await listReviews({}, req.query);
  success(res, 200, "Reviews fetched", reviews, meta);
}));

router.patch("/admin/:id", protect, authorize("admin"), validate(z.object({ isVisible: z.boolean() })), asyncHandler(async (req, res) => {
  const review = await mongoose.connection.transaction(async (session) => {
    const current = await Review.findById(req.params.id).session(session);
    if (!current) throw new ApiError(404, "Review not found");
    current.isVisible = req.body.isVisible;
    return current.save({ session });
  });
  success(res, 200, "Review updated", review);
}));

router.get("/:product", asyncHandler(async (req, res) => {
  const product = await getProduct(req.params.product);
  const { reviews, meta } = await listReviews({ product: product._id, isVisible: true }, req.query);
  success(res, 200, "Reviews fetched", reviews, meta);
}));

router.get("/:product/me", protect, asyncHandler(async (req, res) => {
  const product = await getProduct(req.params.product);
  const review = await Review.findOne({ product: product._id, user: req.user._id });
  success(res, 200, "Review fetched", { review });
}));

router.put("/:product/me", protect, validate(reviewSchema), asyncHandler(async (req, res) => {
  const product = await getProduct(req.params.product);
  const filter = { product: product._id, user: req.user._id };
  const review = await mongoose.connection.transaction(async (session) => {
    const purchase = await Order.exists({ user: req.user._id, "items.product": product._id, status: "Delivered" }).session(session);
    const current = await Review.findOne(filter).session(session) || new Review(filter);
    Object.assign(current, req.body, { verifiedPurchase: Boolean(purchase) });
    return current.save({ session });
  });
  success(res, 200, "Review saved", review);
}));

router.delete("/:product/me", protect, asyncHandler(async (req, res) => {
  const product = await getProduct(req.params.product);
  await mongoose.connection.transaction((session) => (
    Review.findOneAndDelete({ product: product._id, user: req.user._id }).session(session)
  ));
  success(res, 200, "Review removed");
}));

module.exports = router;
