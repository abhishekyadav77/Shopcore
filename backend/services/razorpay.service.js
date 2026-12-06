const { createHash, createHmac, timingSafeEqual } = require("node:crypto");
const ApiError = require("../utils/ApiError");
const Order = require("../models/Order");
const PaymentAttempt = require("../models/PaymentAttempt");
const { getQuote, quoteFingerprint } = require("./checkout.service");
const { cancelOrder, createOrder, getOrder } = require("./order.service");

function config() {
  const { RAZORPAY_KEY_ID: keyId, RAZORPAY_KEY_SECRET: secret, RAZORPAY_WEBHOOK_SECRET: webhookSecret } = process.env;
  if (!keyId || !secret || (!keyId.startsWith("rzp_test_") && !webhookSecret)) {
    throw new ApiError(503, "Online payment is currently unavailable");
  }
  return { keyId, secret, webhookSecret };
}

function validSignature(message, signature, secret) {
  if (!secret || typeof signature !== "string" || !/^[a-f\d]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(message).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

async function gateway(path, body) {
  const { keyId, secret } = config();
  try {
    const response = await fetch("https://api.razorpay.com/v1" + path, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Basic " + Buffer.from(keyId + ":" + secret).toString("base64"),
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000),
    });
    if (response.ok) return await response.json();
  } catch {
    // Status can be checked again after an ambiguous network failure.
  }
  throw new ApiError(502, "Could not confirm the operation with Razorpay. Please try again.");
}

async function start(userId, input) {
  const { keyId } = config();
  const quote = await getQuote(userId, input);
  if (quote.couponError) throw new ApiError(400, quote.couponError);
  const totalPaise = Math.round(quote.total * 100);
  if (totalPaise !== input.totalPaise) throw new ApiError(409, "The checkout total changed. Review the updated quote.");
  if (totalPaise < 100) throw new ApiError(400, "Use cash on delivery for orders below ₹1");

  const fingerprint = quoteFingerprint(quote);
  const filter = { user: userId, requestId: input.requestId };
  let attempt = await PaymentAttempt.findOne(filter);

  if (!attempt) {
    const receipt = createHash("sha256").update(String(userId) + input.requestId).digest("hex").slice(0, 40);
    const created = await gateway("/orders", { receipt, amount: totalPaise, currency: "INR" });
    if (typeof created.id !== "string" || created.amount !== totalPaise || created.currency !== "INR") {
      throw new ApiError(502, "Razorpay returned an unexpected order");
    }
    attempt = await PaymentAttempt.findOneAndUpdate(
      filter,
      { $setOnInsert: { ...input, quoteFingerprint: fingerprint, razorpayOrderId: created.id } },
      { upsert: true, returnDocument: "after" }
    );
  }

  if (attempt.quoteFingerprint !== fingerprint) throw new ApiError(409, "Your checkout changed. Start a new payment.");
  return { key: keyId, order_id: attempt.razorpayOrderId, amount: totalPaise, currency: "INR", name: "ShopCore" };
}

function matches(payment, attempt) {
  return payment.order_id === attempt.razorpayOrderId &&
    payment.currency === "INR" && payment.amount === attempt.totalPaise;
}

async function fulfill(attempt, paymentId) {
  let order = await Order.findOne({ user: attempt.user, requestId: attempt.requestId });
  if (order && (order.razorpayPaymentId !== paymentId || order.razorpayOrderId !== attempt.razorpayOrderId)) {
    throw new ApiError(409, "This order has a different payment");
  }
  if (order && order.paymentStatus !== "pending") return order;

  const paymentPath = "/payments/" + encodeURIComponent(paymentId);
  let payment = await gateway(paymentPath);
  if (payment.id !== paymentId || !matches(payment, attempt)) {
    throw new ApiError(409, "Razorpay returned a different payment");
  }
  if (order && (payment.status === "failed" || payment.status === "refunded")) {
    return cancelOrder(attempt.user, String(order._id), paymentId);
  }
  if (!["authorized", "captured"].includes(payment.status)) {
    throw new ApiError(409, "Razorpay has not authorized this payment");
  }
  if (!order) {
    if (payment.status === "captured") throw new ApiError(409, "This payment requires support to reconcile");
    order = await createOrder(attempt.user, attempt, "razorpay", paymentId);
    if (order.razorpayPaymentId !== paymentId) throw new ApiError(409, "This order has a different payment");
  }

  if (payment.status === "authorized") {
    try {
      payment = await gateway(paymentPath + "/capture", { amount: attempt.totalPaise, currency: "INR" });
    } catch {
      payment = await gateway(paymentPath);
    }
  }
  if (payment.id !== paymentId || !matches(payment, attempt) || payment.status !== "captured") {
    throw new ApiError(502, "Payment confirmation is pending. Check your order before trying again.");
  }
  return Order.findOneAndUpdate(
    { _id: order._id, paymentStatus: "pending", status: "Pending" },
    { $set: { status: "Confirmed", paymentStatus: "paid" }, $push: { statusHistory: { status: "Confirmed" } } },
    { returnDocument: "after" }
  ).then((confirmed) => confirmed || getOrder(attempt.user, String(order._id)));
}

async function verify(userId, input) {
  const attempt = await PaymentAttempt.findOne({ user: userId, razorpayOrderId: input.razorpay_order_id });
  if (!attempt || !validSignature(
    attempt.razorpayOrderId + "|" + input.razorpay_payment_id,
    input.razorpay_signature,
    config().secret
  )) throw new ApiError(400, "Could not verify the Razorpay payment");
  return fulfill(attempt, input.razorpay_payment_id);
}

async function reconcile(userId, orderId) {
  const order = await getOrder(userId, orderId);
  if (order.paymentMethod !== "razorpay" || order.paymentStatus !== "pending" || !order.razorpayPaymentId) return order;
  const attempt = await PaymentAttempt.findOne({ user: userId, razorpayOrderId: order.razorpayOrderId });
  if (!attempt) throw new ApiError(409, "This payment requires support to reconcile");
  return fulfill(attempt, order.razorpayPaymentId);
}

async function webhook(body, signature) {
  if (!Buffer.isBuffer(body) || !validSignature(body, signature, config().webhookSecret)) {
    throw new ApiError(400, "Invalid payment webhook signature");
  }
  let event;
  try {
    event = JSON.parse(body);
  } catch {
    throw new ApiError(400, "Invalid payment webhook");
  }
  if (!["payment.authorized", "payment.captured", "payment.failed", "refund.processed"].includes(event.event)) return;
  if (event.event === "refund.processed") {
    const paymentId = event.payload?.refund?.entity?.payment_id;
    if (typeof paymentId !== "string") return;
    const order = await Order.findOne({ razorpayPaymentId: paymentId, paymentStatus: "pending" });
    if (order) await reconcile(order.user, String(order._id));
    return;
  }
  const payment = event.payload?.payment?.entity;
  if (typeof payment?.id !== "string" || typeof payment.order_id !== "string") return;
  const attempt = await PaymentAttempt.findOne({ razorpayOrderId: payment.order_id });
  if (event.event === "payment.failed" && !(await Order.exists({ razorpayPaymentId: payment.id, paymentStatus: "pending" }))) return;
  if (attempt) await fulfill(attempt, payment.id);
}

module.exports = { start, verify, webhook, reconcile };
