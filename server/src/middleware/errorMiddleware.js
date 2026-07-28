export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error(err);
  res.locals.error = err; // Make error available to other middlewares on res

  if (res.headersSent) return next(err);

  const status = err.statusCode || (err.name === 'MulterError' ? 413 : err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500);

  let message = err.message || 'Request failed';

  if (status >= 500) {
    if (status === 502) {
      message = 'A service we depend on is unavailable. Please try again later.';
    } else if (status === 503) {
      message = 'The service is temporarily unavailable. Please try again later.';
    } else {
      message = 'An unexpected error occurred on the server.';
    }
  }

  res.status(status).json({ message });
}
