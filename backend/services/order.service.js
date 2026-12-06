const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Coupon = require("../models/Coupon");
const Order = require("../models/Order");
const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");
const { getPagination, buildPaginationMeta } = require("../utils/pagination");
const isObjectId = require("../utils/isObjectId");
const { getQuote, quoteFingerprint } = require("./checkout.service");

async function changeStock(item, quantity, session) {
  const filter = { _id: item.product };
  let path = "stock";
  if (item.variantId) {
    filter.variants = { $elemMatch: { _id: item.variantId } };
    if (quantity < 0) filter.variants.$elemMatch.stock = { $gte: -quantity };
    path = "variants.$.stock";
  } else if (quantity < 0) {
    filter.stock = { $gte: -quantity };
  }
  if (quantity < 0) filter.isActive = true;
  const result = await Product.updateOne(filter, { $inc: { [path]: quantity } }, { session });
  if (quantity < 0 && result.modifiedCount !== 1) {
    throw new ApiError(409, "Stock changed. Review your cart and try again.");
  }
}

async function createOrder(userId, input, paymentMethod = "cod", razorpayPaymentId = null) {
  return mongoose.connection.transaction(async (session) => {
    const existing = await Order.findOne({ user: userId, requestId: input.requestId }).session(session);
    if (existing) {
      if (existing.paymentMethod !== paymentMethod) throw new ApiError(409, "Payment method changed. Start a new checkout.");
      return existing;
    }

    const quote = await getQuote(userId, input, session);
    if (paymentMethod === "razorpay" && quoteFingerprint(quote) !== input.quoteFingerprint) {
      throw new ApiError(409, "Your checkout changed after payment authorization.");
    }
    if (quote.couponError) throw new ApiError(400, quote.couponError);
    if (Math.round(quote.total * 100) !== input.totalPaise) {
      throw new ApiError(409, "The checkout total changed. Review the updated quote.");
    }

    const items = quote.items.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.images[0].url,
      variant: item.variant ? `${item.variant.type}: ${item.variant.value}` : null,
      variantId: item.variant?._id,
      priceAtPurchase: item.unitPrice,
      quantity: item.quantity,
    }));

    for (const item of items) await changeStock(item, -item.quantity, session);

    if (quote.couponCode) {
      await Coupon.updateOne({ code: quote.couponCode }, { $inc: { usedCount: 1 } }, { session });
    }

    const order = new Order({
      user: userId,
      requestId: input.requestId,
      items,
      shippingAddress: quote.shippingAddress,
      subtotal: quote.subtotal,
      discount: quote.discount,
      tax: quote.tax,
      shippingCost: quote.shippingCost,
      total: quote.total,
      couponCode: quote.couponCode,
      paymentMethod,
      razorpayOrderId: input.razorpayOrderId,
      razorpayPaymentId,
      status: paymentMethod === "cod" ? "Confirmed" : "Pending",
    });
    await order.save({ session });
    await Cart.updateOne(
      { user: userId },
      { $pull: { items: { _id: { $in: quote.items.map((item) => item._id) } } } },
      { session }
    );
    return order;
  });
}

async function getOrder(userId, id, session = null) {
  if (!isObjectId(id)) throw new ApiError(404, "Order not found");
  const order = await Order.findOne({ _id: id, user: userId }).session(session);
  if (!order) throw new ApiError(404, "Order not found");
  return order;
}

async function listOrders(userId, query) {
  const { page, limit, skip } = getPagination(query);
  const filter = { user: userId };
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  return { orders, meta: buildPaginationMeta(page, limit, total) };
}

async function cancelOrder(userId, id, failedOnlinePayment = null) {
  return mongoose.connection.transaction(async (session) => {
    const order = await getOrder(userId, id, session);
    if (order.status === "Cancelled") return order;
    const canCancel = failedOnlinePayment
      ? order.status === "Pending" && order.paymentStatus === "pending" && order.razorpayPaymentId === failedOnlinePayment
      : order.paymentMethod === "cod" && order.isCancellable();
    if (!canCancel) {
      throw new ApiError(409, "This order cannot be cancelled here");
    }
    for (const item of order.items) await changeStock(item, item.quantity, session);
    if (order.couponCode) {
      await Coupon.updateOne(
        { code: order.couponCode, usedCount: { $gt: 0 } },
        { $inc: { usedCount: -1 } },
        { session }
      );
    }
    order.status = "Cancelled";
    if (failedOnlinePayment) order.paymentStatus = "failed";
    return order.save({ session });
  });
}

module.exports = { createOrder, getOrder, listOrders, cancelOrder };
