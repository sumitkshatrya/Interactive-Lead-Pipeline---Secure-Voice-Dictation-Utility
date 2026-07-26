const express = require('express');
const { getDashboardStats, getUsers, getUserById, getLeads, getTranscriptions, getActivityLog, exportActivityLog } = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { requireDB } = require('../middleware/databaseMiddleware');

const router = express.Router();

// All admin routes require a database connection, a valid token, and an 'admin' role.
router.use(requireDB);
router.use(requireAuth);
router.use(requireRole('admin'));

// Define the admin-specific routes
router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.get('/leads', getLeads);
router.get('/transcriptions', getTranscriptions);
router.get('/activity/export', exportActivityLog);
router.get('/activity', getActivityLog);

module.exports = router;