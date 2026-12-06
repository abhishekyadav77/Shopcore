// Throw `new ApiError(404, "Product not found")` from anywhere (controller or service)
// and the centralized error handler in middleware/errorHandler.js will format it correctly.
class ApiError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true; // distinguishes "expected" errors from real bugs
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
