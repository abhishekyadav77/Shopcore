// Run with: node scripts/test-models.js
// Uses the async validate() (NOT the deprecated validateSync(), which does not
// run pre('validate') hooks in Mongoose 9 — see README/chat notes) so this
// exercises required fields, enums, custom validators AND slug-generation
// hooks, with ZERO database connection needed. Full CRUD against a real
// Atlas cluster should still be tested manually once MONGO_URI is set.

const mongoose = require("mongoose");
const User = require("../models/User");
const Category = require("../models/Category");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Review = require("../models/Review");
const Coupon = require("../models/Coupon");

let failures = 0;

function check(label, condition) {
  if (condition) {
    console.log(`  PASS  ${label}`);
  } else {
    console.log(`  FAIL  ${label}`);
    failures++;
  }
}

// Returns the ValidationError if invalid, or undefined if valid — mirrors
// the old validateSync() return shape but via the real async validate path.
async function getValidationError(doc) {
  try {
    await doc.validate();
    return undefined;
  } catch (err) {
    return err;
  }
}

async function main() {
  console.log("\n--- User ---");
  {
    const noEmail = new User({ name: "Test", password: "password123" });
    check("rejects missing email", !!(await getValidationError(noEmail))?.errors.email);

    const shortPassword = new User({ name: "Test", email: "a@b.com", password: "short" });
    check("rejects password under 8 chars", !!(await getValidationError(shortPassword))?.errors.password);

    const badRole = new User({ name: "Test", email: "a@b.com", password: "password123", role: "superadmin" });
    check("rejects invalid role enum", !!(await getValidationError(badRole))?.errors.role);

    const valid = new User({ name: "Test", email: "a@b.com", password: "password123" });
    check("accepts valid user", (await getValidationError(valid)) === undefined);
    check("defaults role to customer", valid.role === "customer");
  }

  console.log("\n--- Category ---");
  {
    const cat = new Category({ name: "Home & Kitchen Appliances" });
    await getValidationError(cat);
    check("auto-generates slug from name", cat.slug === "home-kitchen-appliances");
  }

  console.log("\n--- Product ---");
  {
    const noImages = new Product({
      name: "Test Product",
      description: "desc",
      category: new mongoose.Types.ObjectId(),
      price: 100,
      sku: "SKU1",
      images: [],
    });
    check("rejects empty images array", !!(await getValidationError(noImages))?.errors.images);

    const badDiscount = new Product({
      name: "Test Product",
      description: "desc",
      category: new mongoose.Types.ObjectId(),
      price: 100,
      discountPrice: 150,
      sku: "SKU2",
            images: [{ url: "http://example.com/a.jpg", publicId: "shopcore/sample" }],
    });
    check("rejects discountPrice >= price", !!(await getValidationError(badDiscount))?.errors.discountPrice);

    const valid = new Product({
      name: "Wireless Mouse",
      description: "desc",
      category: new mongoose.Types.ObjectId(),
      price: 999,
      discountPrice: 799,
      sku: "sku-mouse-01",
           images: [{ url: "http://example.com/a.jpg", publicId: "shopcore/sample" }],
    });
    const err = await getValidationError(valid);
    check("auto-generates slug", valid.slug === "wireless-mouse");
    check("uppercases SKU", valid.sku === "SKU-MOUSE-01");
    check("accepts valid discountPrice < price", err === undefined);
  }

  console.log("\n--- Order ---");
  {
    const noItems = new Order({
      user: new mongoose.Types.ObjectId(),
      items: [],
      shippingAddress: {
        fullName: "A", phone: "123", addressLine1: "x", city: "x", state: "x", postalCode: "x",
      },
      subtotal: 100,
      total: 100,
      paymentMethod: "razorpay",
    });
    check("rejects order with zero items", !!(await getValidationError(noItems))?.errors.items);

    const badStatus = new Order({
      user: new mongoose.Types.ObjectId(),
      items: [{ product: new mongoose.Types.ObjectId(), name: "x", image: "x", priceAtPurchase: 10, quantity: 1 }],
      shippingAddress: {
        fullName: "A", phone: "123", addressLine1: "x", city: "x", state: "x", postalCode: "x",
      },
      subtotal: 10,
      total: 10,
      paymentMethod: "razorpay",
      status: "InTransit", // not a real status
    });
    check("rejects invalid status enum", !!(await getValidationError(badStatus))?.errors.status);

    check("Pending is cancellable", new Order({ status: "Pending" }).isCancellable() === true);
    check("Delivered is not cancellable", new Order({ status: "Delivered" }).isCancellable() === false);
  }

  console.log("\n--- Review ---");
  {
    const badRating = new Review({
      user: new mongoose.Types.ObjectId(),
      product: new mongoose.Types.ObjectId(),
      rating: 6,
    });
    check("rejects rating above 5", !!(await getValidationError(badRating))?.errors.rating);
  }

  console.log("\n--- Coupon ---");
  {
    const c = new Coupon({
      code: "save10",
      type: "percentage",
      value: 10,
      maxDiscount: 200,
      expiresAt: new Date(Date.now() - 1000), // already expired
    });
    await getValidationError(c);
    check("uppercases coupon code", c.code === "SAVE10");
    check("expired coupon flagged invalid", c.isValidForOrder(1000).valid === false);
    check("discount capped at maxDiscount", c.calculateDiscount(5000) === 200);
  }

  console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}\n`);
  process.exit(failures === 0 ? 0 : 1);
}

main();
