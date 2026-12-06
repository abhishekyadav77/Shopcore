const express = require("express");
const protect = require("../middleware/auth");
const validate = require("../middleware/validate");
const { quoteSchema, orderSchema } = require("../validators/checkout.validators");
const { z } = require("zod");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const payments = require("../services/razorpay.service");
const controller = require("../controllers/checkout.controller");

const router = express.Router();
router.use(protect);

router.post("/quote", validate(quoteSchema), controller.getQuote);

router.post("/orders", validate(orderSchema), controller.placeOrder);

router.post("/payments", validate(orderSchema), asyncHandler(async (req, res) => {
  success(res, 201, "Payment started", await payments.start(req.user._id, req.body));
}));
router.post("/payments/verify", validate(z.object({
  razorpay_order_id: z.string().regex(/^order_[A-Za-z0-9]+$/),
  razorpay_payment_id: z.string().regex(/^pay_[A-Za-z0-9]+$/),
  razorpay_signature: z.string().regex(/^[a-f\d]{64}$/i),
})), asyncHandler(async (req, res) => {
  success(res, 200, "Payment confirmed", await payments.verify(req.user._id, req.body));
}));

module.exports = router;