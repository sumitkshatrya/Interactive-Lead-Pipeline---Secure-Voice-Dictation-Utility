import { AppError } from '../utils/appError.js';

export const requireAdmin = (req, res, next) => {
  try {
    
    if (!req.user) {
      return next(
        new AppError('Unauthorized. Please log in first.', 401)
      );
    }

    
    if (req.user.role !== 'admin') {
      return next(
        new AppError('Forbidden. Administrator access required.', 403)
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};