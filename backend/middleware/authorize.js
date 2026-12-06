const ApiError = require("../utils/ApiError");

// Usage: router.get("/admin/x", protect, authorize("admin"), controller.x)
// Must run AFTER `protect` — relies on req.user already being set.
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, "Not authenticated");
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, "You do not have permission to perform this action");
    }
    next();
  };
}

module.exports = authorize;