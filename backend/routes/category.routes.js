const express = require("express");
const protect = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const { createCategorySchema, updateCategorySchema } = require("../validators/category.validators");
const controller = require("../controllers/category.controller");

const router = express.Router();

// Public reads — active categories only. :id accepts a Mongo id OR a slug.
router.get("/", controller.listCategories);
// Admin list (includes inactive), admin-only.
router.get("/admin/list", protect, authorize("admin"), controller.listAllCategories);
router.get("/:id", controller.getCategory);

// Admin-only writes
router.post("/", protect, authorize("admin"), validate(createCategorySchema), controller.createCategory);
router.patch("/:id", protect, authorize("admin"), validate(updateCategorySchema), controller.updateCategory);
router.delete("/:id", protect, authorize("admin"), controller.deleteCategory);
router.patch("/:id/toggle-active", protect, authorize("admin"), controller.toggleActive);

module.exports = router;