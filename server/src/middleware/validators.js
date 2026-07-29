import { AppError } from '../utils/appError.js';

/**
 * Validate required request fields.
 *
 * @param {Object} body - Request body.
 * @param {string[]} fields - Required field names.
 *
 * Example:
 * requireFields(req.body, ['username', 'password']);
 */
export const requireFields = (body, fields = []) => {
  if (!body || typeof body !== 'object') {
    throw new AppError('Request body is required.', 400);
  }

  for (const field of fields) {
    const value = body[field];

    const isEmptyString =
      typeof value === 'string' && value.trim() === '';

    const isEmptyArray =
      Array.isArray(value) && value.length === 0;

    if (
      value === undefined ||
      value === null ||
      isEmptyString ||
      isEmptyArray
    ) {
      throw new AppError(
        `Missing required field: ${field}`,
        400
      );
    }
  }

  return true;
};