const { z } = require("zod");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const ApiError = require("../utils/ApiError");
const productService = require("../services/product.service");

const listProducts = asyncHandler(async (req, res) => {
  const { products, meta } = await productService.listProducts(req.query);
  success(res, 200, "Products fetched", products, meta);
});

// Distinct brands + price range for the current filter scope, used to build
// the filter sidebar's options (never offers a brand with zero matches).
const getFacets = asyncHandler(async (req, res) => {
  const facets = await productService.getProductFacets(req.query);
  success(res, 200, "Facets fetched", facets);
});

// Search-as-you-type dropdown — separate from the main listing so it stays fast.
const getSuggestions = asyncHandler(async (req, res) => {
  const suggestions = await productService.getSearchSuggestions(req.query.q);
  success(res, 200, "Suggestions fetched", suggestions);
});

// Admin table view — includes inactive products
const listAllProducts = asyncHandler(async (req, res) => {
  const { products, meta } = await productService.listProducts(req.query, { includeInactive: true });
  success(res, 200, "Products fetched", products, meta);
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProduct(req.params.id);
  success(res, 200, "Product fetched", product);
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  success(res, 201, "Product created", product);
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  success(res, 200, "Product updated", product);
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  success(res, 200, "Product deleted");
});

const toggleActive = asyncHandler(async (req, res) => {
  const product = await productService.toggleActive(req.params.id);
  success(res, 200, `Product ${product.isActive ? "activated" : "deactivated"}`, product);
});

const stockSchema = z.object({ stock: z.number().int().min(0, "Stock cannot be negative") });

const updateStock = asyncHandler(async (req, res) => {
  const result = stockSchema.safeParse(req.body);
  if (!result.success) {
    throw new ApiError(400, "Validation failed", result.error.issues.map((i) => i.message));
  }
  const product = await productService.updateStock(req.params.id, result.data.stock);
  success(res, 200, "Stock updated", product);
});

module.exports = { listProducts, listAllProducts, getFacets, getSuggestions, getProduct, createProduct, updateProduct, deleteProduct, toggleActive, updateStock };