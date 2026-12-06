// Escapes regex special characters so a brand name like "C++ Tools" or
// "3M" can't accidentally break (or exploit) a $regex query.
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = escapeRegex;