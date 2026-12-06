const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const categoryService = require("../services/category.service");

const listCategories = asyncHandler(async (req, res) => {
  const { categories, meta } = await categoryService.listCategories(req.query);
  success(res, 200, "Categories fetched", categories, meta);
});

const getCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategory(req.params.id);
  success(res, 200, "Category fetched", category);
});

// Admin table view — includes inactive categories
const listAllCategories = asyncHandler(async (req, res) => {
  const { categories, meta } = await categoryService.listCategories(req.query, { includeInactive: true });
  success(res, 200, "Categories fetched", categories, meta);
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body);
  success(res, 201, "Category created", category);
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);
  success(res, 200, "Category updated", category);
});

const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  success(res, 200, "Category deleted");
});

const toggleActive = asyncHandler(async (req, res) => {
  const category = await categoryService.toggleActive(req.params.id);
  success(res, 200, `Category ${category.isActive ? "activated" : "deactivated"}`, category);
});

module.exports = { listCategories, listAllCategories, getCategory, createCategory, updateCategory, deleteCategory, toggleActive };