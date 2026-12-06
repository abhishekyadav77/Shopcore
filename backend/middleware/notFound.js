const { error } = require("../utils/apiResponse");

function notFound(req, res) {
  error(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

module.exports = notFound;
