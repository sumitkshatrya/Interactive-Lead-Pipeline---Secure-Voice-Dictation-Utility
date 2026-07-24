const express = require('express');
const router = express.Router();
const { createLead } = require('../controllers/leadController');
const { requireAuth } = require('../middleware/authMiddleware');
const { logActivity } = require('../middleware/activityLogger');

const optionalAuth = (req, res, next) => {
  if (req.headers.authorization) {
    return requireAuth(req, res, next);
  }
  return next();
};

router.post('/', optionalAuth, createLead, logActivity('CREATE_LEAD'));

module.exports = router;
