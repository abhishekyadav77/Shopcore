const Product = require("../models/Product");
const Category = require("../models/Category");
const ApiError = require("../utils/ApiError");
const isObjectId = require("../utils/isObjectId");
const escapeRegex = require("../utils/escapeRegex");
const { getPagination, buildPaginationMeta } = require("../utils/pagination");
const { deleteFromCloudinary } = require("../utils/cloudinaryUpload");

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
  rating: { ratingAvg: -1 },
  // No order data until Phase 13 — reviewCount is the closest honest proxy for
  // "popular" we actually have right now.
  popularity: { reviewCount: -1 },
};

function resolveSort(query) {
  if (query.search && !query.sort) return { score: { $meta: "textScore" } }; // best text match first
  return SORT_OPTIONS[query.sort] || SORT_OPTIONS.newest;
}

// Builds the Mongo filter for listings. Public callers (storefront) only see
// active products in active categories; admin callers pass includeInactive.
// Returns null when the requested category doesn't exist (=> empty result).
async function buildProductFilter(query, { includeInactive = false } = {}) {
  const filter = {};

  if (!includeInactive) {
    filter.isActive = true;
    const activeCategoryIds = await Category.find({ isActive: true }).distinct("_id");
    filter.category = { $in: activeCategoryIds };
  }

  if (query.category) {
    const categoryFilter = isObjectId(query.category)
      ? { _id: query.category }
      : { slug: String(query.category).toLowerCase() };
    if (!includeInactive) categoryFilter.isActive = true;

    const category = await Category.findOne(categoryFilter);
    if (!category) return null;
    filter.category = category._id;
  }

  if (query.search) {
    filter.$text = { $search: String(query.search) };
  }

  if (query.brand) {
    const brands = String(query.brand).split(",").map((b) => b.trim()).filter(Boolean);
    filter.brand = { $in: brands.map((b) => new RegExp(`^${escapeRegex(b)}$`, "i")) };
  }

  const minPrice = query.minPrice != null && query.minPrice !== "" ? Number(query.minPrice) : null;
  const maxPrice = query.maxPrice != null && query.maxPrice !== "" ? Number(query.maxPrice) : null;
  const priceRange = {};
  if (minPrice != null && !Number.isNaN(minPrice)) priceRange.$gte = minPrice;
  if (maxPrice != null && !Number.isNaN(maxPrice)) priceRange.$lte = maxPrice;
  if (Object.keys(priceRange).length > 0) filter.price = priceRange;

  const minRating = query.minRating != null && query.minRating !== "" ? Number(query.minRating) : null;
  if (minRating != null && !Number.isNaN(minRating)) filter.ratingAvg = { $gte: minRating };

  if (query.hasDiscount === "true") {
    filter.discountPrice = { $exists: true, $ne: null };
  }

  // "In stock" means EITHER the base stock is > 0, OR at least one variant is —
  // matches the same rule the storefront card/details pages already use.
  if (query.inStock === "true") {
    filter.$or = [{ stock: { $gt: 0 } }, { "variants.stock": { $gt: 0 } }];
  }

  return filter;
}

// Distinct brands + price range for the current category/search scope, so the
// filter sidebar only ever offers options that actually exist right now.
async function getProductFacets(query) {
  const filter = await buildProductFilter(query);
  if (!filter) return { brands: [], priceRange: { min: 0, max: 0 } };

  const [brands, priceStats] = await Promise.all([
    Product.distinct("brand", { ...filter, brand: { $ne: null, $ne: "" } }),
    Product.aggregate([
      { $match: filter },
      { $group: { _id: null, min: { $min: "$price" }, max: { $max: "$price" } } },
    ]),
  ]);

  const { min = 0, max = 0 } = priceStats[0] || {};
  return { brands: brands.filter(Boolean).sort(), priceRange: { min, max } };
}

// Lightweight name/slug matches for a search-as-you-type dropdown — not the
// full listing query, so it stays fast even before Phase 20's real analytics.
async function getSearchSuggestions(searchText, limit = 6) {
  if (!searchText || !searchText.trim()) return [];

  const activeCategoryIds = await Category.find({ isActive: true }).distinct("_id");
  return Product.find(
    { $text: { $search: searchText }, isActive: true, category: { $in: activeCategoryIds } },
    { name: 1, slug: 1, images: { $slice: 1 }, score: { $meta: "textScore" } }
  )
    .sort({ score: { $meta: "textScore" } })
    .limit(limit);
}

async function listProducts(query, options = {}) {
  const { page, limit, skip } = getPagination(query);

  const filter = await buildProductFilter(query, options);
  if (!filter) return { products: [], meta: buildPaginationMeta(page, limit, 0) };

  const [products, total] = await Promise.all([
    Product.find(filter).populate("category", "name slug").sort(resolveSort(query)).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return { products, meta: buildPaginationMeta(page, limit, total) };
}

async function getProduct(idOrSlug, { includeInactive = false } = {}) {
  const filter = isObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: String(idOrSlug).toLowerCase() };
  if (!includeInactive) filter.isActive = true;

  const product = await Product.findOne(filter).populate("category", "name slug isActive");

  if (!product || (!includeInactive && !product.category?.isActive)) {
    throw new ApiError(404, "Product not found");
  }
  return product;
}

async function assertCategoryExists(categoryId) {
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(400, "Category does not exist");
}

async function createProduct(data) {
  await assertCategoryExists(data.category);
  return Product.create(data);
}

async function updateProduct(id, data) {
  if (data.category) await assertCategoryExists(data.category);

  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, "Product not found");

  let imagesToCleanUp = [];
  if (data.images) {
    const newPublicIds = new Set(data.images.map((img) => img.publicId));
    imagesToCleanUp = product.images.filter((img) => !newPublicIds.has(img.publicId));
  }

  Object.assign(product, data);
  await product.save();

  await Promise.all(imagesToCleanUp.map((img) => deleteFromCloudinary(img.publicId)));

  return product;
}

async function deleteProduct(id) {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, "Product not found");

  await product.deleteOne();
  await Promise.all(product.images.map((img) => deleteFromCloudinary(img.publicId)));
}

async function toggleActive(id) {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, "Product not found");
  product.isActive = !product.isActive;
  await product.save();
  return product;
}

async function updateStock(id, stock) {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, "Product not found");
  product.stock = stock;
  await product.save();
  return product;
}

module.exports = {
  buildProductFilter,
  getProductFacets,
  getSearchSuggestions,
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleActive,
  updateStock,
};