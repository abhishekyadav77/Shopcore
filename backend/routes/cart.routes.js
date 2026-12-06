const express = require("express");
const protect = require("../middleware/auth");
const validate = require("../middleware/validate");
const { addItemSchema, updateItemSchema } = require("../validators/cart.validators");
const controller = require("../controllers/cart.controller");

const router = express.Router();

// Every cart route requires a logged-in user — the Cart model has one
// document per user, so there's no such thing as an anonymous cart here.
router.use(protect);

router.get("/", controller.getCart);
router.post("/items", validate(addItemSchema), controller.addItem);
router.patch("/items/:itemId", validate(updateItemSchema), controller.updateItem);
router.delete("/items/:itemId", controller.removeItem);
router.delete("/", controller.clearCart);

module.exports = router;