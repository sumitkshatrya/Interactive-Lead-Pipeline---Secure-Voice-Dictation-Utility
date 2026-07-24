const ActivityLog = require('../models/ActivityLog');
const LoginHistory = require('../models/LoginHistory');

/**
 * Middleware factory to log a specific action to the ActivityLog.
 * @param {string} action - A description of the action being performed (e.g., 'CREATE_LEAD').
 * @param {(req: import('express').Request) => object} getDetails - A function to extract relevant details from the request.
 */
const logActivity = (action, getDetails) => async (req, res, next) => {
  // This middleware should run after the action's controller has finished.
  // We listen for the 'finish' event on the response object.
  res.on('finish', () => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      try {
        ActivityLog.create({
          userId: req.user?.sub,
          username: req.user?.username || 'public',
          action,
          details: getDetails ? getDetails(req) : undefined,
        }).catch(err => console.error('Failed to log activity:', err));
      } catch (err) {
        console.error('Error creating activity log:', err);
      }
    }
  });
  next();
};

const logLogin = (req, res, next) => {
  res.on('finish', () => {
    const success = res.statusCode >= 200 && res.statusCode < 300;
    const { username } = req.body;
    LoginHistory.create({ userId: req.user?.sub, username, success }).catch(err => console.error('Failed to log login:', err));
  });
  next();
};

module.exports = { logActivity, logLogin };