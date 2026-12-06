const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { verifyToken } = require("../utils/jwt");
const User = require("../models/User");

// Reads the JWT from the httpOnly cookie (never from a header the frontend
// could tamper with) and re-fetches the user from the DB on every request —
// role and status are NEVER trusted from the token payload alone.
const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) {
    throw new ApiError(401, "Not authenticated — please log in");
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired session — please log in again");
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new ApiError(401, "User no longer exists");
  }
  if (user.status === "disabled") {
    throw new ApiError(403, "Your account has been disabled");
  }

  req.user = user;
  next();
});

module.exports = protect;