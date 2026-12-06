const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");
const cartService = require("./cart.service");

async function findOrCreateWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });
  return wishlist;
}

// Populates the wishlist and prunes products that were hard-deleted —
// populate() leaves `null` in their place, same pattern as cart.service.js.
async function getPopulatedWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId }).populate("products");
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });

  const before = wishlist.products.length;
  wishlist.products = wishlist.products.filter((p) => p != null);
  if (wishlist.products.length !== before) await wishlist.save();

  return wishlist;
}

// Deactivated products stay visible (with isActive: false) rather than being
// silently dropped — the user should see why something disappeared, same
// reasoning as the cart's "unavailable" items.
function decorateWishlist(wishlist) {
  const items = wishlist.products.map((product) => ({
    _id: product._id,
    name: product.name,
    slug: product.slug,
    images: product.images,
    price: product.price,
    discountPrice: product.discountPrice,
    stock: product.stock,
    variants: product.variants,
    ratingAvg: product.ratingAvg,
    reviewCount: product.reviewCount,
    isActive: product.isActive,
  }));
  return { _id: wishlist._id, items, itemCount: items.length };
}

async function getWishlist(userId) {
  return decorateWishlist(await getPopulatedWishlist(userId));
}

async function addItem(userId, productId) {
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(404, "Product not found");

  const wishlist = await findOrCreateWishlist(userId);
  const alreadyIn = wishlist.products.some((id) => id.toString() === productId);
  if (!alreadyIn) {
    wishlist.products.push(productId);
    await wishlist.save();
  }
  return getWishlist(userId);
}

async function removeItem(userId, productId) {
  const wishlist = await findOrCreateWishlist(userId);
  wishlist.products = wishlist.products.filter((id) => id.toString() !== productId);
  await wishlist.save();
  return getWishlist(userId);
}

// Reuses cart.service's addItem so stock/variant/active validation is
// identical to adding from the product page — one rulebook, not two.
async function moveToCart(userId, productId, variantId) {
  const cart = await cartService.addItem(userId, { productId, variantId, quantity: 1 });
  await removeItem(userId, productId); // only reached once addItem has actually succeeded
  const wishlist = await getWishlist(userId);
  return { cart, wishlist };
}

module.exports = { getWishlist, addItem, removeItem, moveToCart };