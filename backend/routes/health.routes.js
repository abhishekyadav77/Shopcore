const express = require("express");
const { success } = require("../utils/apiResponse");

const router = express.Router();

router.get("/", (req, res) => {
  success(res, 200, "API is healthy", {
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
