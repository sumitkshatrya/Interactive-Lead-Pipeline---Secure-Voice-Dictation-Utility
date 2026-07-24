const { requireAuth } = require('./authMiddleware');
const { requireRole } = require('./authMiddleware');

const requireAdmin = [requireAuth, requireRole('admin')];

module.exports = { requireAdmin };