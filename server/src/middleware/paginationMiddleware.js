

export const parsePagination = (req, res, next) => {
  let page = Number.parseInt(req.query.page, 10);
  let limit = Number.parseInt(req.query.limit, 10);

  
  if (Number.isNaN(page) || page < 1) {
    page = 1;
  }

  
  const defaultLimit = req.originalUrl.startsWith('/api/admin') ? 20 : 6;

  if (Number.isNaN(limit) || limit < 1) {
    limit = defaultLimit;
  }

  
  limit = Math.min(limit, 50);

  const skip = (page - 1) * limit;

  req.pagination = {
    page,
    limit,
    skip,
  };

  next();
};