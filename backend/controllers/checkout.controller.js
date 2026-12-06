const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const checkoutService = require("../services/checkout.service");

const orderService = require("../services/order.service");

const getQuote = asyncHandler(async (req, res) => {
  const quote = await checkoutService.getQuote(req.user._id, req.body);
  success(res, 200, "Quote calculated", quote);
});

const placeOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user._id, req.body);
  success(res, 201, "Order placed", order);
});

module.exports = { getQuote, placeOrder };