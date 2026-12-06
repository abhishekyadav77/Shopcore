const crypto = require("crypto");

// Returns two versions of the same random token:
// - rawToken: emailed to the user, never stored anywhere
// - hashedToken: stored in the DB
// Even if the database ever leaks, no valid reset/verification links can be
// reconstructed from it (same principle as password hashing).
function generateToken() {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");
  return { rawToken, hashedToken };
}

function hashToken(rawToken) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

module.exports = { generateToken, hashToken };