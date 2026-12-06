const express = require("express");
const protect = require("../middleware/auth");
const validate = require("../middleware/validate");
const { addressSchema, updateAddressSchema } = require("../validators/user.validators");
const controller = require("../controllers/user.controller");

const router = express.Router();
router.use(protect); // every route here manages the logged-in user's own data

router.get("/addresses", controller.listAddresses);
router.post("/addresses", validate(addressSchema), controller.addAddress);
router.patch("/addresses/:addressId", validate(updateAddressSchema), controller.updateAddress);
router.delete("/addresses/:addressId", controller.deleteAddress);
router.patch("/addresses/:addressId/default", controller.setDefaultAddress);

module.exports = router;