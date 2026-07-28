/**
 * Middleware to parse and validate pagination query parameters.
 * Attaches a `pagination` object to the request.
 */
export function parsePagination(req, res, next) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const defaultLimit = req.path.includes('/admin') ? 20 : 6;
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || defaultLimit));
  const skip = (page - 1) * limit;

  req.pagination = { page, limit, skip };
  next();
}