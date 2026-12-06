const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// Usage: const { page, limit, skip } = getPagination(req.query);
// ...then build meta with buildPaginationMeta(page, limit, total) for the response.
function getPagination(query) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function buildPaginationMeta(page, limit, total) {
  return { page, limit, total, totalPages: Math.ceil(total / limit) || 1 };
}

module.exports = { getPagination, buildPaginationMeta };