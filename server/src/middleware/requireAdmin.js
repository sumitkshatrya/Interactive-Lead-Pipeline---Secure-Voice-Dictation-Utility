import { AppError } from '../utils/appError.js';

/**
 * Middleware to ensure the user has an 'admin' role.
 * Must be used after requireAuth.
 */
export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return next(new AppError('Forbidden: Administrator access required.', 403));
  }
  next();
};