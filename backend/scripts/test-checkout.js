const assert = require("node:assert/strict");
const { createHmac, randomUUID } = require("node:crypto");
const { Writable } = require("node:stream");
const { once } = require("node:events");
const mongoose = require("mongoose");
process.env.NODE_ENV = "test";
const app = require("../app");
const User = require("../models/User");
const Product = require("../models/Product");
const Category = require("../models/Category");
const Coupon = require("../models/Coupon");
const Order = require("../models/Order");
const { signToken } = require("../utils/jwt");

function mockRazorpay() {
  const fetchLocal = global.fetch;
  process.env.RAZORPAY_KEY_ID = "rzp_test_shopcore";
  process.env.RAZORPAY_KEY_SECRET = randomUUID();
  process.env.RAZORPAY_WEBHOOK_SECRET = randomUUID();
  const payment = { id: "pay_Mock1", order_id: "order_Mock1", amount: 108300, currency: "INR", status: "authorized" };
  let captures = 0;
  let interruptCapture = true;
  let interruptLookup = false;
  global.fetch = async (url, options) => {
    if (url.startsWith("http://127.0.0.1:")) return fetchLocal(url, options);
    assert.equal(new URL(url).origin, "https://api.razorpay.com");
    if (url.endsWith("/orders")) {
      const order = JSON.parse(options.body);
      assert.equal(order.amount, payment.amount);
      assert.equal(order.currency, "INR");
      return Response.json({ id: payment.order_id, amount: order.amount, currency: order.currency });
    }
    if (url.endsWith("/capture")) {
      if (interruptCapture) {
        interruptCapture = false;
        interruptLookup = true;
        return Response.json({}, { status: 503 });
      }
      captures++;
      assert.equal(JSON.parse(options.body).amount, payment.amount);
      payment.status = "captured";
    }
    assert.ok(url.includes("/payments/" + payment.id));
    if (interruptLookup) {
      interruptLookup = false;
      return Response.json({}, { status: 503 });
    }
    return Response.json(payment);
  };
  return { payment, captures: () => captures, restore: () => { global.fetch = fetchLocal; } };
}

async function run() {
  const uri = process.env.SHOPCORE_TEST_MONGO_URI;
  if (!uri || !/^mongodb:\/\/127\.0\.0\.1:\d+\/shopcore_test\?replicaSet=/.test(uri)) {
    throw new Error("Set SHOPCORE_TEST_MONGO_URI to an isolated local replica set and shopcore_test database");
  }
  process.env.JWT_SECRET = randomUUID();
  await mongoose.connect(uri, { dbName: "shopcore_test_" + randomUUID().replaceAll("-", "") });
  const server = app.listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const base = "http://127.0.0.1:" + server.address().port + "/api";
    async function request(path, user, body, method = body ? "POST" : "GET") {
      const response = await fetch(base + path, {
        method,
        headers: {
          ...(user ? { Cookie: "token=" + signToken(user._id.toString()) } : {}),
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      return { status: response.status, ...(await response.json()) };
    }

    const user = await User.create({
      name: "Test Shopper", email: "shopper@example.test", password: "shopcore-test-password",
      addresses: [{ fullName: "Test Shopper", phone: "9999999999", addressLine1: "1 Example Road", city: "Pune", state: "Maharashtra", postalCode: "411001" }],
    });
    const other = await User.create({ name: "Other Shopper", email: "other@example.test", password: "shopcore-test-password" });
    const category = await Category.create({ name: "Test gear" });
    const product = await Product.create({
      name: "Test lamp", sku: "TEST-LAMP", description: "Test product", category: category._id,
      images: [{ url: "https://example.test/lamp.png", publicId: "test-lamp" }],
      price: 500, variants: [{ type: "color", value: "Blue", stock: 2, priceModifier: 10 }],
    });
    const item = { productId: String(product._id), variantId: String(product.variants[0]._id), quantity: 2 };
    const coupon = await Coupon.create({
      code: "TEST10", type: "percentage", value: 10, expiresAt: new Date(Date.now() + 3600000), usageLimit: 1,
    });

    assert.equal((await request("/health")).status, 200);
    assert.equal((await request("/missing")).status, 404);
    assert.equal((await request("/wishlist")).status, 401);
    assert.equal((await request("/wishlist/items", user, { productId: item.productId })).status, 201);
    assert.equal((await request("/wishlist", user)).data.items.length, 1);
    assert.equal((await request("/cart/items", user, item)).status, 201);
    const input = { addressId: String(user.addresses[0]._id), couponCode: coupon.code };
    const quote = await request("/checkout/quote", user, input);
    assert.equal(quote.status, 200, JSON.stringify(quote));
    assert.equal(quote.data.total, 1083);
    const orderInput = { ...input, totalPaise: 108300, requestId: randomUUID() };
    assert.equal((await request("/checkout/orders", user, { ...orderInput, totalPaise: 1 })).status, 409);
    const responses = await Promise.all([
      request("/checkout/orders", user, orderInput),
      request("/checkout/orders", user, orderInput),
    ]);
    for (const result of responses) assert.equal(result.status, 201, JSON.stringify(result));
    const order = responses[0].data;
    assert.equal(order._id, responses[1].data._id);
    assert.equal(order.items[0].priceAtPurchase, 510);
    assert.equal(order.status, "Confirmed");
    assert.equal((await request("/cart", user)).data.items.length, 0);
    assert.equal(await Order.countDocuments({ user: user._id }), 1);
    assert.equal((await Product.findById(product._id)).variants[0].stock, 0);
    assert.equal((await Coupon.findById(coupon._id)).usedCount, 1);
    assert.equal((await request("/orders/" + order._id, other)).status, 404);
    assert.equal((await request("/orders", user)).data.length, 1);
    for (const result of await Promise.all([
      request("/orders/" + order._id + "/cancel", user, {}),
      request("/orders/" + order._id + "/cancel", user, {}),
    ])) assert.equal(result.data.status, "Cancelled", JSON.stringify(result));
    assert.equal((await Product.findById(product._id)).variants[0].stock, 2);
    assert.equal((await Coupon.findById(coupon._id)).usedCount, 0);
    const mock = mockRazorpay();
    try {
      assert.equal((await request("/cart/items", user, item)).status, 201);
      const pending = await request("/checkout/payments", user, { ...orderInput, requestId: randomUUID() });
      assert.equal(pending.status, 201, JSON.stringify(pending));
      assert.equal((await Product.findById(product._id)).variants[0].stock, 2);
      const payment = {
        razorpay_order_id: pending.data.order_id,
        razorpay_payment_id: mock.payment.id,
        razorpay_signature: "0".repeat(64),
      };
      assert.equal((await request("/checkout/payments/verify", user, payment)).status, 400);
      payment.razorpay_signature = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(payment.razorpay_order_id + "|" + payment.razorpay_payment_id).digest("hex");
      assert.equal((await request("/checkout/payments/verify", other, payment)).status, 400);
      assert.equal((await request("/checkout/payments/verify", user, payment)).status, 502);
      const orders = (await request("/orders", user)).data;
      const reserved = orders.find((order) => order.paymentMethod === "razorpay");
      assert.equal(reserved.paymentStatus, "pending");
      assert.equal((await Product.findById(product._id)).variants[0].stock, 0);
      const confirmed = await request("/orders/" + reserved._id + "/reconcile-payment", user, {});
      assert.equal(confirmed.status, 200, JSON.stringify(confirmed));
      assert.equal(confirmed.data.paymentStatus, "paid");
      assert.equal(confirmed.data.status, "Confirmed");
      assert.equal((await request("/checkout/payments/verify", user, payment)).data._id, confirmed.data._id);
      const body = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: mock.payment } } });
      const webhook = await fetch(base + "/checkout/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET).update(body).digest("hex"),
        },
        body,
      });
      assert.equal(webhook.status, 200);
      assert.equal(mock.captures(), 1);
      assert.equal((await Product.findById(product._id)).variants[0].stock, 0);
      assert.equal(await Order.countDocuments({ user: user._id }), 2);
    } finally {
      mock.restore();
    }
    const admin = await User.create({ name: "Test Admin", email: "admin@example.test", password: "shopcore-test-password", role: "admin" });
    assert.equal((await request("/admin/dashboard", user)).status, 403);
    assert.equal((await request("/admin/dashboard", admin)).data.orders, 2);
    const paidOrder = await Order.findOne({ user: user._id, paymentStatus: "paid" });
    const orderRoute = "/admin/orders/" + paidOrder._id + "/status";
    assert.equal((await request(orderRoute, admin, { status: "Delivered" }, "PATCH")).status, 409);
    for (const status of ["Processing", "Packed", "Shipped", "Out for Delivery", "Delivered"]) {
      assert.equal((await request(orderRoute, admin, { status }, "PATCH")).data.status, status);
    }
    const review = await request("/reviews/" + product._id + "/me", user, { rating: 5, comment: "Test review" }, "PUT");
    assert.equal(review.status, 200, JSON.stringify(review));
    assert.equal(review.data.verifiedPurchase, true);
    assert.equal((await Product.findById(product._id)).ratingAvg, 5);
    assert.equal((await request("/reviews/" + product._id)).data.length, 1);
    assert.equal((await request("/reviews/admin/" + review.data._id, admin, { isVisible: false }, "PATCH")).status, 200);
    assert.equal((await request("/reviews/" + product._id)).data.length, 0);
    assert.equal((await Product.findById(product._id)).reviewCount, 0);
    assert.equal((await request("/reviews/" + product._id + "/me", user, undefined, "DELETE")).status, 200);

    const cloudinary = require("../config/cloudinary");
    const savedUpload = cloudinary.uploader.upload_stream;
    cloudinary.uploader.upload_stream = (_options, callback) => new Writable({
      write(_chunk, _encoding, next) { next(); },
      final(next) {
        callback(null, { secure_url: "https://example.test/upload.png", public_id: "mock-upload" });
        next();
      },
    });
    try {
      const images = new FormData();
      images.append("images", new Blob(["mock image"], { type: "image/png" }), "mock.png");
      const upload = await fetch(base + "/upload/images", {
        method: "POST", headers: { Cookie: "token=" + signToken(String(admin._id)) }, body: images,
      });
      assert.equal(upload.status, 201);
      const catalogImage = (await upload.json()).data[0];
      assert.equal(catalogImage.publicId, "mock-upload");
      assert.equal((await request("/categories", admin, { name: "Test catalog", image: catalogImage })).status, 201);
    } finally {
      cloudinary.uploader.upload_stream = savedUpload;
    }

    const requestedEmails = [];
    const nodemailer = require("nodemailer");
    const savedTransport = nodemailer.createTransport;
    process.env.SMTP_HOST = "smtp.example.test";
    nodemailer.createTransport = () => ({ sendMail: async (email) => { requestedEmails.push(email); } });
    try {
      const email = "reset@example.test";
      const password = "initial-test-password";
      assert.equal((await request("/auth/register", null, { email, password, name: "Test Email" })).status, 201);
      const verifyPath = requestedEmails[0].html.match(/\/verify-email\/[a-f\d]+/)[0];
      assert.equal((await request("/auth" + verifyPath)).status, 200);
      assert.equal((await request("/auth/forgot-password", null, { email })).status, 200);
      const resetPath = requestedEmails[1].html.match(/\/reset-password\/[a-f\d]+/)[0];
      const next = { password: "updated-test-password" };
      assert.equal((await request("/auth" + resetPath, null, next)).status, 200);
      assert.equal((await request("/auth" + resetPath, null, next)).status, 400);
      assert.equal((await request("/auth/login", null, { email, ...next })).status, 200);
    } finally {
      nodemailer.createTransport = savedTransport;
    }
    console.log("ShopCore integration checks passed");
  } finally {
    server.close();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
