const express = require("express");
const protect = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const { createProductSchema, updateProductSchema } = require("../validators/product.validators");
const controller = require("../controllers/product.controller");

const router = express.Router();

// Public reads — active products in active categories only.
// ?category= accepts a category id or slug. :id accepts a Mongo id OR a slug.
router.get("/", controller.listProducts);
router.get("/facets", controller.getFacets);
router.get("/suggestions", controller.getSuggestions);
// Admin list (includes inactive), admin-only.
router.get("/admin/list", protect, authorize("admin"), controller.listAllProducts);
router.get("/:id", controller.getProduct);

// Admin-only writes
router.post("/", protect, authorize("admin"), validate(createProductSchema), controller.createProduct);
router.patch("/:id", protect, authorize("admin"), validate(updateProductSchema), controller.updateProduct);
router.delete("/:id", protect, authorize("admin"), controller.deleteProduct);
router.patch("/:id/toggle-active", protect, authorize("admin"), controller.toggleActive);
router.patch("/:id/stock", protect, authorize("admin"), controller.updateStock);

module.exports = router;