const express = require("express");
const protect = require("../middleware/auth");
const validate = require("../middleware/validate");
const { addItemSchema, moveToCartSchema } = require("../validators/wishlist.validators");
const controller = require("../controllers/wishlist.controller");

const router = express.Router();
router.use(protect);

router.get("/", controller.getWishlist);
router.post("/items", validate(addItemSchema), controller.addItem);
router.delete("/items/:productId", controller.removeItem);
router.post("/items/:productId/move-to-cart", validate(moveToCartSchema), controller.moveToCart);

module.exports = router;