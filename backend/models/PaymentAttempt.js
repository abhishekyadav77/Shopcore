const mongoose = require("mongoose");

const paymentAttemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true },
  razorpayOrderId: { type: String, required: true, unique: true },
  addressId: { type: String, required: true },
  requestId: { type: String, required: true },
  couponCode: String,
  totalPaise: { type: Number, required: true },
  quoteFingerprint: { type: String, required: true },
});

paymentAttemptSchema.index({ user: 1, requestId: 1 }, { unique: true });

module.exports = mongoose.model("PaymentAttempt", paymentAttemptSchema);
