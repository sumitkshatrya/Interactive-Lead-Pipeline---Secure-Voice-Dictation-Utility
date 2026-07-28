import ActivityLog from '../models/ActivityLog.js';
import LoginHistory from '../models/LoginHistory.js';

/**
 * Middleware factory to log a specific action to the ActivityLog.
 * @param {string} action - A description of the action being performed (e.g., 'CREATE_LEAD').
 * @param {(req: import('express').Request) => object} getDetails - A function to extract relevant details from the request.
 */
export const logActivity = (action, getDetails) => async (req, res, next) => {
  
  ActivityLog.create({
    userId: req.user?.sub,
    username: req.user?.username || 'public',
    action,
    details: getDetails ? getDetails(req) : {},
  }).catch(err => console.error('Failed to log activity:', err));
  
  next();
};

export const logLogin = (req, res, next) => {
  res.on('finish', () => {
    const success = res.statusCode >= 200 && res.statusCode < 300;
    const { username } = req.body;
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];

    // Don't await, let it run in the background
    LoginHistory.create({
      userId: success ? req.user?.sub : null,
      username, success, ipAddress, userAgent
    }).catch(err => console.error('Failed to log login:', err));
  });
  next();
};