// Replacement for `express-mongo-sanitize`, which is Express 4.x-only: it tries to
// do `req.query = ...`, but Express 5 made req.query a getter with no setter, which
// throws "Cannot set property query ... which has only a getter". Instead, this
// walks the object and deletes/repairs dangerous keys IN PLACE, so nothing is
// ever reassigned — only mutated.

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Strips any key that starts with "$" (Mongo operator) or contains "." (path injection)
function sanitizeInPlace(obj) {
  if (Array.isArray(obj)) {
    obj.forEach((item) => sanitizeInPlace(item));
    return obj;
  }

  if (!isPlainObject(obj)) return obj;

  for (const key of Object.keys(obj)) {
    if (key.startsWith("$") || key.includes(".")) {
      delete obj[key];
      continue;
    }
    if (isPlainObject(obj[key]) || Array.isArray(obj[key])) {
      sanitizeInPlace(obj[key]);
    }
  }

  return obj;
}

function sanitize(req, res, next) {
  if (req.body) sanitizeInPlace(req.body);
  if (req.params) sanitizeInPlace(req.params);
  if (req.query) sanitizeInPlace(req.query); // mutated in place — never reassigned
  next();
}

module.exports = sanitize;
