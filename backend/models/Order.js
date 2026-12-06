const mongoose = require("mongoose");
const addressSchema = require("./address.schema");

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
  "Returned",
  "Refunded",
];

// Orders that can still be cancelled by the customer (Phase 20 enforces this on the API too)
const CANCELLABLE_STATUSES = ["Pending", "Confirmed", "Processing"];

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true }, // snapshot — survives the product being renamed/deleted later
    image: { type: String, required: true }, // snapshot
    variant: { type: String, default: null }, // snapshot description, e.g. "Size: M"
    variantId: { type: mongoose.Schema.Types.ObjectId, default: null },
    priceAtPurchase: { type: Number, required: true, min: 0 }, // NEVER re-read from Product after order creation
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
    note: { type: String, default: "" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "An order must contain at least one item",
      },
    },
    shippingAddress: { type: addressSchema, required: true }, // embedded snapshot, not a ref
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    shippingCost: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    couponCode: { type: String, default: null },
    requestId: { type: String },
    paymentMethod: { type: String, enum: ["razorpay", "cod"], required: true },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    razorpayOrderId: { type: String, default: null },
    razorpayPaymentId: { type: String, default: null },
    status: { type: String, enum: ORDER_STATUSES, default: "Pending" },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, requestId: 1 }, { unique: true, partialFilterExpression: { requestId: { $type: "string" } } });
orderSchema.index({ user: 1, createdAt: -1 });

// Auto-append to the timeline on creation and on every status change,
// instead of relying on every controller to remember to do it.
orderSchema.pre("save", function trackStatusHistory() {
  if (this.isNew || this.isModified("status")) {
    this.statusHistory.push({ status: this.status, changedAt: new Date() });
  }
});

orderSchema.methods.isCancellable = function isCancellable() {
  return CANCELLABLE_STATUSES.includes(this.status);
};

orderSchema.statics.ORDER_STATUSES = ORDER_STATUSES;
orderSchema.statics.CANCELLABLE_STATUSES = CANCELLABLE_STATUSES;

module.exports = mongoose.model("Order", orderSchema);
