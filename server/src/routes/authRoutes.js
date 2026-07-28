import express from 'express';
import rateLimit from 'express-rate-limit';
import { login, signup } from '../controllers/authController.js';
import { logLogin } from '../middleware/activityLogger.js';

const router = express.Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many authentication attempts. Try again later.' } });

router.post('/login', authLimiter, login, logLogin); // The login controller must call next() for logLogin to run.
router.post('/signup', authLimiter, signup);

export default router;
