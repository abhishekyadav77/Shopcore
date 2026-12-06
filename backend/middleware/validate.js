const ApiError = require("../utils/ApiError");

// Usage: router.post("/register", validate(registerSchema), controller.register)
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => issue.message);
      return next(new ApiError(400, "Validation failed", errors));
    }
    req.body = result.data; // only the validated/coerced fields move forward
    next();
  };
}

module.exports = validate;