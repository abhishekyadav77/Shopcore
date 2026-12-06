const Category = require("../models/Category");
const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");
const isObjectId = require("../utils/isObjectId");
const { getPagination, buildPaginationMeta } = require("../utils/pagination");
const { deleteFromCloudinary } = require("../utils/cloudinaryUpload");

// Public callers only see active categories; admin routes pass includeInactive.
async function listCategories(query, { includeInactive = false } = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = includeInactive ? {} : { isActive: true };

  const [categories, total] = await Promise.all([
    Category.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Category.countDocuments(filter),
  ]);

  return { categories, meta: buildPaginationMeta(page, limit, total) };
}

// Accepts either a Mongo id or a slug, so storefront URLs can be /category/electronics
async function getCategory(idOrSlug, { includeInactive = false } = {}) {
  const filter = isObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: String(idOrSlug).toLowerCase() };
  if (!includeInactive) filter.isActive = true;

  const category = await Category.findOne(filter);
  if (!category) throw new ApiError(404, "Category not found");
  return category;
}

async function createCategory(data) {
  if (data.parent) {
    const parentExists = await Category.findById(data.parent);
    if (!parentExists) throw new ApiError(400, "Parent category does not exist");
  }
  return Category.create(data);
}

async function updateCategory(id, data) {
  if (data.parent) {
    if (data.parent === id) throw new ApiError(400, "A category cannot be its own parent");
    const parentExists = await Category.findById(data.parent);
    if (!parentExists) throw new ApiError(400, "Parent category does not exist");
  }

  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, "Category not found");

  const oldImage = category.image;
  const replacingImage = data.image && oldImage && data.image.publicId !== oldImage.publicId;

  Object.assign(category, data);
  await category.save();

  if (replacingImage) await deleteFromCloudinary(oldImage.publicId);

  return category;
}

async function deleteCategory(id) {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, "Category not found");

  const productCount = await Product.countDocuments({ category: id });
  if (productCount > 0) {
    throw new ApiError(409, `Cannot delete category with ${productCount} existing product(s). Reassign or remove them first.`);
  }

  await category.deleteOne();
  if (category.image) await deleteFromCloudinary(category.image.publicId);
}

async function toggleActive(id) {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, "Category not found");
  category.isActive = !category.isActive;
  await category.save();
  return category;
}

module.exports = {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  toggleActive,
};