const isProd = () => process.env.NODE_ENV === "production";

const COOKIE_NAME = "token";
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function cookieOptions() {
  return {
    httpOnly: true, // JS on the frontend can never read this — mitigates XSS token theft
    secure: isProd(), // HTTPS-only in production
    sameSite: isProd() ? "none" : "lax", // "none" needed cross-site (Vercel <-> Render) in prod
  };
}

function setTokenCookie(res, token) {
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: COOKIE_MAX_AGE_MS });
}

function clearTokenCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

module.exports = { setTokenCookie, clearTokenCookie, COOKIE_NAME };