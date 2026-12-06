const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true },
    images: [{ type: String }],
    verifiedPurchase: { type: Boolean, default: false }, // set true only if an order lookup confirms purchase (Phase 15)
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// One review per user per product — resubmitting should be an edit, not a new document
reviewSchema.index({ user: 1, product: 1 }, { unique: true });

// Recalculates the parent Product's ratingAvg/reviewCount from all visible reviews.
// Called from post-save/post-remove hooks below AND reusable from the review
// controller/service after an admin hides a review.
reviewSchema.statics.recalculateProductRating = async function (productId, session = null) {
  const Product = mongoose.model("Product");
  const stats = await this.aggregate([
    { $match: { product: productId, isVisible: true } },
    { $group: { _id: "$product", avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]).session(session);

  const { avgRating = 0, count = 0 } = stats[0] || {};
  await Product.findByIdAndUpdate(productId, {
    ratingAvg: Math.round(avgRating * 10) / 10, // one decimal place
    reviewCount: count,
  }, { session });
};

reviewSchema.post("save", function () {
  return this.constructor.recalculateProductRating(this.product, this.$session());
});

// findOneAndDelete covers Review.findByIdAndDelete(...) used by admin moderation
reviewSchema.post("findOneAndDelete", function (doc) {
  if (doc) return doc.constructor.recalculateProductRating(doc.product, this.getOptions().session);
});

module.exports = mongoose.model("Review", reviewSchema);
