/**
 * Middleware that rejects requests when MongoDB is not connected.
 * Used on routes that depend on database access.
 */
function requireDB(req, res, next) {
  if (!req.app.locals.dbConnected) {
    return res.status(503).json({
      message: 'Database unavailable. Set MONGODB_SKIP=false and ensure MongoDB is running, or use MONGODB_SKIP=true for offline dev.'
    });
  }
  next();
}

module.exports = { requireDB };