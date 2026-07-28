import express from 'express';
import { getDashboardStats, getUsers, getUserById, getLeads, getTranscriptions, getActivityLog, exportActivityLog } from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireDB } from '../middleware/databaseMiddleware.js';
import { parsePagination } from '../middleware/paginationMiddleware.js';

const router = express.Router();

// All admin routes require a database connection, a valid token, and an 'admin' role.
router.use(requireDB, requireAdmin);

// Define the admin-specific routes
router.get('/dashboard', getDashboardStats);
router.get('/users', parsePagination, getUsers);
router.get('/users/:id', getUserById);
router.get('/leads', parsePagination, getLeads);
router.get('/transcriptions', parsePagination, getTranscriptions);
router.get('/activity/export', exportActivityLog);
router.get('/activity', parsePagination, getActivityLog);

export default router;