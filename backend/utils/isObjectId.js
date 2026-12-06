// mongoose.isValidObjectId() returns true for ANY 12-character string, so a
// 12-letter slug like "smartwatches" would be mistaken for an id. This strict
// check only accepts real 24-char hex ObjectIds.
function isObjectId(value) {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
}

module.exports = isObjectId;