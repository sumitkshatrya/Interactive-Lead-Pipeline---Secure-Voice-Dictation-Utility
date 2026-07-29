
export const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};


export const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

 
  if (err.name === "MulterError") {
    statusCode = 400;

    switch (err.code) {
      case "LIMIT_FILE_SIZE":
        message = "Uploaded file is too large.";
        break;
      case "LIMIT_UNEXPECTED_FILE":
        message = "Unexpected file upload.";
        break;
      default:
        message = err.message;
    }
  }

  
  if (err.code === 11000) {
    statusCode = 409;
    message = "Duplicate record already exists.";
  }

  
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

 
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token.";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired.";
  }

  
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID.";
  }

  
  if (statusCode >= 500) {
    message = "An unexpected server error occurred.";
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(process.env.NODE_ENV !== "production" && {
      stack: err.stack,
    }),
  });
};