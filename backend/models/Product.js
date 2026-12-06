const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, trim: true }, // e.g. "size", "color"
    value: { type: String, required: true, trim: true }, // e.g. "M", "Red"
    stock: { type: Number, required: true, min: 0, default: 0 },
    priceModifier: { type: Number, default: 0 }, // added to base price for this variant
  },
  { _id: true }
);

// Cloudinary image information
// url = actual image URL
// publicId = Cloudinary asset identifier used when deleting/replacing the image
const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },

    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    brand: {
      type: String,
      trim: true,
    },

    // Changed from:
    // images: { type: [String], ... }

    // To Cloudinary-aware image objects
    images: {
      type: [imageSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one product image is required",
      },
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    discountPrice: {
      type: Number,
      min: 0,
      validate: {
        validator: function (value) {
          return value == null || value < this.price;
        },
        message: "discountPrice must be lower than price",
      },
    },

    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    variants: [variantSchema],

    specifications: {
      type: Map,
      of: String,
      default: {},
    },

    ratingAvg: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },

  { timestamps: true }
);

productSchema.pre("validate", function generateSlug() {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
});

// Search (Phase 7): text index across the fields customers actually search by
productSchema.index({
  name: "text",
  description: "text",
  brand: "text",
});

// Filtering (Phase 7): category + active-status is the most common storefront query
productSchema.index({
  category: 1,
  isActive: 1,
});

// Price-range filtering/sorting
productSchema.index({
  price: 1,
});

module.exports = mongoose.model("Product", productSchema);