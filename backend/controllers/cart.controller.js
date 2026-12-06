const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const cartService = require("../services/cart.service");

const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user._id);
  success(res, 200, "Cart fetched", cart);
});

const addItem = asyncHandler(async (req, res) => {
  const cart = await cartService.addItem(req.user._id, req.body);
  success(res, 201, "Item added to cart", cart);
});

const updateItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateItemQuantity(req.user._id, req.params.itemId, req.body.quantity);
  success(res, 200, "Cart item updated", cart);
});

const removeItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeItem(req.user._id, req.params.itemId);
  success(res, 200, "Item removed from cart", cart);
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user._id);
  success(res, 200, "Cart cleared", cart);
});

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };