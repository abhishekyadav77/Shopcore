const Cart = require("../models/Cart");
const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");

async function findOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

// Populates the cart and prunes items whose product was hard-deleted —
// nothing useful can ever be shown for a dangling reference, unlike a
// deactivated or out-of-stock product (which stays visible with a reason).
async function getPopulatedCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate("items.product");
  if (!cart) cart = await Cart.create({ user: userId, items: [] });

  const before = cart.items.length;
  cart.items = cart.items.filter((item) => item.product != null);
  if (cart.items.length !== before) await cart.save();

  return cart;
}

// Turns a populated cart document into the response shape the frontend uses.
// Price and stock are computed HERE, live, from the populated product/variant
// — never read from anything the client sent or anything stored on the cart
// itself, so a price change or a stock change is reflected the instant you
// look at the cart, not just at checkout.
function decorateCart(cart) {
  let subtotal = 0;
  let itemCount = 0;

  const items = cart.items.map((item) => {
    const product = item.product;
    const variant = item.variant ? product.variants.id(item.variant) : null;
    const variantMissing = !!item.variant && !variant;
    const stock = variantMissing ? 0 : variant ? variant.stock : product.stock;
    const unitPrice = (product.discountPrice ?? product.price) + (variant?.priceModifier || 0);
    const lineTotal = unitPrice * item.quantity;
    const isAvailable = product.isActive && !variantMissing && stock >= item.quantity;

    if (isAvailable) {
      subtotal += lineTotal;
      itemCount += item.quantity;
    }

    let unavailableReason = null;
    if (!product.isActive) unavailableReason = "This product is no longer available";
    else if (variantMissing) unavailableReason = "This option is no longer available";
    else if (stock < item.quantity) unavailableReason = stock === 0 ? "Out of stock" : `Only ${stock} left in stock`;

    return {
      _id: item._id,
      product: {
        _id: product._id,
        name: product.name,
        slug: product.slug,
        images: product.images,
        price: product.price,
        discountPrice: product.discountPrice,
        isActive: product.isActive,
      },
      variant: variant ? { _id: variant._id, type: variant.type, value: variant.value, priceModifier: variant.priceModifier, stock: variant.stock } : null,
      quantity: item.quantity,
      unitPrice,
      lineTotal,
      availableStock: stock,
      isAvailable,
      unavailableReason,
    };
  });

  return { _id: cart._id, items, itemCount, subtotal };
}

async function getCart(userId, session = null) {
  if (session) {
    const cart = await Cart.findOne({ user: userId }).session(session).populate("items.product");
    if (!cart) return { items: [], itemCount: 0, subtotal: 0 };
    if (cart.items.some((item) => item.product == null)) {
      throw new ApiError(409, "Some cart items were removed. Review your cart and try again.");
    }
    return decorateCart(cart);
  }
  return decorateCart(await getPopulatedCart(userId));
}

async function addItem(userId, { productId, variantId, quantity = 1 }) {
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(404, "Product not found");

  if (product.variants.length > 0 && !variantId) {
    throw new ApiError(400, "Please select an option before adding to cart");
  }

  let variant = null;
  if (variantId) {
    variant = product.variants.id(variantId);
    if (!variant) throw new ApiError(400, "Selected variant no longer exists");
  }

  const stock = variant ? variant.stock : product.stock;

  const cart = await findOrCreateCart(userId);
  const existing = cart.items.find(
    (i) => i.product.toString() === productId && (i.variant ? i.variant.toString() : null) === (variantId || null)
  );
  const currentQty = existing ? existing.quantity : 0;
  const newQty = currentQty + quantity;

  if (newQty > stock) {
    const context = currentQty > 0 ? ` (you already have ${currentQty} in your cart)` : "";
    throw new ApiError(400, stock === 0 ? "This item is out of stock" : `Only ${stock} left in stock${context}`);
  }

  if (existing) existing.quantity = newQty;
  else cart.items.push({ product: productId, variant: variantId || null, quantity });

  await cart.save();
  return getCart(userId);
}

async function updateItemQuantity(userId, itemId, quantity) {
  const cart = await findOrCreateCart(userId);
  const item = cart.items.id(itemId);
  if (!item) throw new ApiError(404, "Cart item not found");

  const product = await Product.findById(item.product);
  if (!product) {
    item.deleteOne();
    await cart.save();
    throw new ApiError(404, "This product is no longer available and was removed from your cart");
  }

  const variant = item.variant ? product.variants.id(item.variant) : null;
  const stock = variant ? variant.stock : product.stock;
  if (quantity > stock) throw new ApiError(400, stock === 0 ? "This item is out of stock" : `Only ${stock} left in stock`);

  item.quantity = quantity;
  await cart.save();
  return getCart(userId);
}

async function removeItem(userId, itemId) {
  const cart = await findOrCreateCart(userId);
  const item = cart.items.id(itemId);
  if (!item) throw new ApiError(404, "Cart item not found");
  item.deleteOne();
  await cart.save();
  return getCart(userId);
}

async function clearCart(userId) {
  const cart = await findOrCreateCart(userId);
  cart.items = [];
  await cart.save();
  return getCart(userId);
}

module.exports = { getCart, addItem, updateItemQuantity, removeItem, clearCart };