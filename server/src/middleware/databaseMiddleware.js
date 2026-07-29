
export const requireDB = (req, res, next) => {
  if (!req.app.locals.dbConnected) {
    return res.status(503).json({
      success: false,
      message: "Database is currently unavailable.",
    });
  }

  next();
};