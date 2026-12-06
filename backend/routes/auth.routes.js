const express = require("express");
const rateLimit = require("express-rate-limit");
const validate = require("../middleware/validate");
const protect = require("../middleware/auth");
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} = require("../validators/auth.validators");
const controller = require("../controllers/auth.controller");

const router = express.Router();

// Tighter than the global limiter — these are the endpoints an attacker
// would hit for credential stuffing or spam registrations.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts. Please try again later." },
});

router.post("/register", authLimiter, validate(registerSchema), controller.register);
router.get("/verify-email/:token", controller.verifyEmail);
router.post("/login", authLimiter, validate(loginSchema), controller.login);
router.post("/logout", controller.logout);
router.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), controller.forgotPassword);
router.post("/reset-password/:token", validate(resetPasswordSchema), controller.resetPassword);
router.patch("/change-password", protect, validate(changePasswordSchema), controller.changePassword);
router.get("/me", protect, controller.getMe);

module.exports = router;