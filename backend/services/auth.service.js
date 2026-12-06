const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const { signToken } = require("../utils/jwt");
const { generateToken, hashToken } = require("../utils/crypto");
const sendEmail = require("../utils/sendEmail");

const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "");

const EMAIL_VERIFICATION_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours
const PASSWORD_RESET_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes

async function registerUser({ name, email, password, phone }) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const { rawToken, hashedToken } = generateToken();

  const user = await User.create({
    name,
    email,
    password, // hashed by the pre('save') hook on the User model
    phone,
    emailVerificationToken: hashedToken,
    emailVerificationExpires: new Date(Date.now() + EMAIL_VERIFICATION_EXPIRY_MS),
  });

  const verifyUrl = `${clientUrl}/verify-email/${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: "Verify your ShopCore account",
    html: `<p>Hi ${user.name},</p><p>Click below to verify your email (expires in 24 hours):</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
  });

  return user;
}

async function verifyEmail(rawToken) {
  const hashedToken = hashToken(rawToken);

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new ApiError(400, "Verification link is invalid or has expired");
  }

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  return user;
}

async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select("+password");

  // Same error for "no such user" and "wrong password" — don't help an
  // attacker enumerate which emails have accounts.
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (user.status === "disabled") {
    throw new ApiError(403, "Your account has been disabled");
  }

  const token = signToken(user._id);
  return { user, token };
}

async function forgotPassword(email) {
  const user = await User.findOne({ email });
  // Silently no-op if the email isn't registered — controller always returns
  // the same success message either way (see auth.controller.js).
  if (!user) return;

  const { rawToken, hashedToken } = generateToken();
  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = new Date(Date.now() + PASSWORD_RESET_EXPIRY_MS);
  await user.save();

  const resetUrl = `${clientUrl}/reset-password/${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: "Reset your ShopCore password",
    html: `<p>Click below to reset your password (expires in 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you didn't request this, ignore this email.</p>`,
  });
}

async function resetPassword(rawToken, newPassword) {
  const hashedToken = hashToken(rawToken);

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new ApiError(400, "Reset link is invalid or has expired");
  }

  user.password = newPassword; // re-hashed by the pre('save') hook
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  return user;
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select("+password");

  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, "Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();
  return user;
}

module.exports = {
  registerUser,
  verifyEmail,
  loginUser,
  forgotPassword,
  resetPassword,
  changePassword,
};