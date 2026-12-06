const { error } = require("../utils/apiResponse");

// Express recognizes this as an error handler ONLY because it takes 4 arguments
// (err, req, res, next) — do not remove any of the four, even unused ones.
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err.errors || null;

  // Mongoose bad ObjectId (e.g. /api/products/not-a-valid-id)
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose schema validation failure
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) => e.message);
  }

  // Mongo duplicate key (e.g. email already registered)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = field ? `${field} already in use` : "Duplicate value";
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  }
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired";
  }


  // Multer upload errors (file size/count limits, unexpected field name)
  if (err.name === "MulterError") {
    statusCode = 400;
    if (err.code === "LIMIT_FILE_SIZE") message = "One or more files exceed the 5MB size limit";
    else if (err.code === "LIMIT_FILE_COUNT") message = "Too many files — maximum 6 per upload";
    else if (err.code === "LIMIT_UNEXPECTED_FILE") message = `Unexpected file field: "${err.field}" — use "images"`;
    else message = err.message;
  }

  // Never leak stack traces or internal details in production
  if (process.env.NODE_ENV === "development" && !err.isOperational) {
    console.error(err);
  } else if (statusCode >= 500 && process.env.NODE_ENV !== "test") {
    console.error("Unhandled error:", err.message);
  }

  return error(res, statusCode, message, errors);
}

module.exports = errorHandler;
