const express = require("express");
const mongoose = require("mongoose");
const { z } = require("zod");
const protect = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { success } = require("../utils/apiResponse");
const { getPagination, buildPaginationMeta } = require("../utils/pagination");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const { cancelOrder } = require("../services/order.service");

const router = express.Router();
router.use(protect, authorize("admin"));

const progression = ["Confirmed", "Processing", "Packed", "Shipped", "Out for Delivery", "Delivered"];

router.get("/dashboard", asyncHandler(async (req, res) => {
  const [products, customers, orders, revenue] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: "paid", status: { $nin: ["Cancelled", "Returned", "Refunded"] } } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
  ]);
  success(res, 200, "Dashboard fetched", { products, customers, orders, revenue: revenue[0]?.total ?? 0 });
}));

router.get("/orders", asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [orders, total] = await Promise.all([
    Order.find().populate("user", "name email").sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(),
  ]);
  success(res, 200, "Orders fetched", orders, buildPaginationMeta(page, limit, total));
}));

router.patch("/orders/:id/status", validate(z.object({ status: z.enum([...progression, "Cancelled"]) })), asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found");
  const { status } = req.body;
  if (status === "Cancelled") {
    const cancelled = await cancelOrder(order.user, String(order._id));
    return success(res, 200, "Order cancelled", cancelled);
  }
  const saved = await mongoose.connection.transaction(async (session) => {
    const current = await Order.findById(order._id).session(session);
    if (current.status === status) return current;
    const position = progression.indexOf(current.status);
    if (position < 0 || progression[position + 1] !== status) {
      throw new ApiError(409, "This order cannot move to the selected status");
    }
    current.status = status;
    if (current.paymentMethod === "cod" && status === "Delivered") current.paymentStatus = "paid";
    return current.save({ session });
  });
  success(res, 200, "Order updated", saved);
}));

router.get("/customers", asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { role: "customer" };
  const [customers, total] = await Promise.all([
    User.find(filter, "name email status emailVerified createdAt").sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  success(res, 200, "Customers fetched", customers, buildPaginationMeta(page, limit, total));
}));

router.patch("/customers/:id/status", validate(z.object({ status: z.enum(["active", "disabled"]) })), asyncHandler(async (req, res) => {
  const customer = await User.findOneAndUpdate(
    { _id: req.params.id, role: "customer" },
    { $set: { status: req.body.status } },
    { returnDocument: "after", projection: "name email status emailVerified" }
  );
  if (!customer) throw new ApiError(404, "Customer not found");
  success(res, 200, "Customer updated", customer);
}));

module.exports = router;
