const express = require("express");
const protect = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const { createCouponSchema, updateCouponSchema } = require("../validators/coupon.validators");
const controller = require("../controllers/coupon.controller");

const router = express.Router();
// Coupons are entirely admin-managed — there's no public listing. Customers
// only ever interact with one by typing its code at checkout.
router.use(protect, authorize("admin"));

router.get("/", controller.listCoupons);
router.get("/:id", controller.getCoupon);
router.post("/", validate(createCouponSchema), controller.createCoupon);
router.patch("/:id", validate(updateCouponSchema), controller.updateCoupon);
router.delete("/:id", controller.deleteCoupon);
router.patch("/:id/toggle-active", controller.toggleActive);

module.exports = router;