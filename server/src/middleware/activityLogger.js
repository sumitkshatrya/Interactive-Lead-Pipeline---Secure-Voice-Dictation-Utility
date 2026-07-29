import ActivityLog from '../models/ActivityLog.js';
import LoginHistory from '../models/LoginHistory.js';

export const logActivity = (action, getDetails = () => ({})) => {
  return async (req, res, next) => {
    try {
      await ActivityLog.create({
        userId: req.user?.sub || null,
        username: req.user?.username || 'public',
        action,
        details: getDetails(req),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        createdAt: new Date(),
      });
    } catch (err) {
      console.error('Failed to log activity:', err.message);
    }

    next();
  };
};

export const logLogin = (req, res, next) => {
  res.on('finish', async () => {
    try {
      const success = res.statusCode >= 200 && res.statusCode < 300;

      await LoginHistory.create({
        userId: success ? req.user?.sub || null : null,
        username: req.body?.username || '',
        success,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        createdAt: new Date(),
      });
    } catch (err) {
      console.error('Failed to log login:', err.message);
    }
  });

  next();
};