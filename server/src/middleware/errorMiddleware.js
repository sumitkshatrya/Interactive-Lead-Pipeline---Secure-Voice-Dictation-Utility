function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error(err);

  if (res.headersSent) return next(err);

  const status = err.statusCode || (err.name === 'MulterError' ? 413 : err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500);
  const message = status >= 500 ? 'Internal Server Error' : (err.message || 'Request failed');

  res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };
