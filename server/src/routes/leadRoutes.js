import express from 'express';
import { createLead } from '../controllers/leadController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { logActivity } from '../middleware/activityLogger.js';

const router = express.Router();
const optionalAuth = (req, res, next) => {
  if (req.headers.authorization) {
    return requireAuth(req, res, next);
  }
  return next();
};

router.post('/', optionalAuth, createLead, logActivity('CREATE_LEAD', req => ({ leadId: req.res.locals.leadId })));

export default router;
