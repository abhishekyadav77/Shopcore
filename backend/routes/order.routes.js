const express = require("express");
const protect = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const payments = require("../services/razorpay.service");
const orders = require("../services/order.service");

const router = express.Router();
router.use(protect);
router.get("/", asyncHandler(async (req, res) => {
  const { orders: records, meta } = await orders.listOrders(req.user._id, req.query);
  success(res, 200, "Orders fetched", records, meta);
}));
router.get("/:id", asyncHandler(async (req, res) => {
  success(res, 200, "Order fetched", await orders.getOrder(req.user._id, req.params.id));
}));
router.post("/:id/cancel", asyncHandler(async (req, res) => {
  success(res, 200, "Order cancelled", await orders.cancelOrder(req.user._id, req.params.id));
}));

router.post("/:id/reconcile-payment", asyncHandler(async (req, res) => {
  success(res, 200, "Payment status updated", await payments.reconcile(req.user._id, req.params.id));
}));

module.exports = router;
