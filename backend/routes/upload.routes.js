const express = require("express");
const protect = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const upload = require("../middleware/upload");
const controller = require("../controllers/upload.controller");

const router = express.Router();

router.post("/images", protect, authorize("admin"), upload.array("images", 6), controller.uploadImages);
router.delete("/", protect, authorize("admin"), controller.deleteImage);

module.exports = router;