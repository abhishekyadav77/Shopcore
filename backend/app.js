const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const sanitize = require("./middleware/sanitize");
const rateLimit = require("express-rate-limit");

const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const healthRoutes = require("./routes/health.routes");

const app = express();

// --- Security & parsing middleware (order matters) ---
app.use(helmet()); // sets safe HTTP headers
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true, // required so the httpOnly JWT cookie is sent/received
  })
);
app.post("/api/checkout/payments/webhook", express.raw({ type: "application/json", limit: "32kb" }),
  require("./utils/asyncHandler")(async (req, res) => {
    await require("./services/razorpay.service").webhook(req.body, req.get("x-razorpay-signature"));
    res.sendStatus(200);
  })
);
app.use(express.json({ limit: "10kb" })); // parse JSON bodies, cap size to limit abuse
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());
app.use(sanitize); // strips Mongo operators ($gt, $ne, ...) from user input, Express-5 safe

if (!["production", "test"].includes(process.env.NODE_ENV)) {
  morgan.token("safe-url", (req) => req.path.replace(/(\/auth\/(?:verify-email|reset-password)\/)[^/]+/, "$1[redacted]"));
  app.use(morgan(":method :safe-url :status :response-time ms"));
}

// Global rate limiter — tighter limits will be added per-route later (auth, payments)
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

// --- Routes ---
app.use("/api/health", healthRoutes);
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/categories", require("./routes/category.routes"));
app.use("/api/products", require("./routes/product.routes"));
app.use("/api/upload", require("./routes/upload.routes"));
app.use("/api/cart", require("./routes/cart.routes"));
app.use("/api/wishlist", require("./routes/wishlist.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/checkout", require("./routes/checkout.routes"));
app.use("/api/admin", require("./routes/admin.routes"));
app.use("/api/reviews", require("./routes/review.routes"));
app.use("/api/orders", require("./routes/order.routes"));
app.use("/api/coupons", require("./routes/coupon.routes"));
// Future phases will add:
// app.use("/api/auth", require("./routes/auth.routes"));
// app.use("/api/products", require("./routes/product.routes"));
// ...etc, one per Phase.

// --- Error handling (must be last) ---
app.use(notFound);
app.use(errorHandler);

module.exports = app;
