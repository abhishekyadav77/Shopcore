const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const authService = require("../services/auth.service");
const { setTokenCookie, clearTokenCookie } = require("../utils/cookie");

const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);
  success(res, 201, "Registration successful. Please check your email to verify your account.", {
    id: user._id,
    name: user.name,
    email: user.email,
  });
});

const verifyEmail = asyncHandler(async (req, res) => {
  await authService.verifyEmail(req.params.token);
  success(res, 200, "Email verified successfully. You can now log in.");
});

function sessionUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    emailVerified: user.emailVerified,
    phone: user.phone,
    addresses: user.addresses,
  };
}

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser(req.body);
  setTokenCookie(res, token);
  success(res, 200, "Login successful", sessionUser(user));
});

const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);
  success(res, 200, "Logged out successfully");
});

const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  success(res, 200, "If an account with that email exists, a reset link has been sent.");
});

const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.params.token, req.body.password);
  success(res, 200, "Password reset successful. You can now log in with your new password.");
});

const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
  success(res, 200, "Password changed successfully");
});

const getMe = asyncHandler(async (req, res) => {
  success(res, 200, "Current user", sessionUser(req.user));
});

module.exports = {
  register,
  verifyEmail,
  login,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  getMe,
};