const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const wishlistService = require("../services/wishlist.service");

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.getWishlist(req.user._id);
  success(res, 200, "Wishlist fetched", wishlist);
});

const addItem = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.addItem(req.user._id, req.body.productId);
  success(res, 201, "Added to wishlist", wishlist);
});

const removeItem = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.removeItem(req.user._id, req.params.productId);
  success(res, 200, "Removed from wishlist", wishlist);
});

const moveToCart = asyncHandler(async (req, res) => {
  const result = await wishlistService.moveToCart(req.user._id, req.params.productId, req.body.variantId);
  success(res, 200, "Moved to cart", result);
});

module.exports = { getWishlist, addItem, removeItem, moveToCart };