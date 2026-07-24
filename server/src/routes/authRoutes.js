const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { login, signup } = require('../controllers/authController');
const { logLogin } = require('../middleware/activityLogger');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many authentication attempts. Try again later.' } });

router.post('/login', authLimiter, login, logLogin);
router.post('/signup', authLimiter, signup);

module.exports = router;
