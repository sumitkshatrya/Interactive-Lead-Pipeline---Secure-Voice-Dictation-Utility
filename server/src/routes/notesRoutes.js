import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getNotes, updateNote, deleteNote } from '../controllers/notesController.js';
import { logActivity } from '../middleware/activityLogger.js';
import { parsePagination } from '../middleware/paginationMiddleware.js';
import { requireNoteOwnership } from '../middleware/ownershipMiddleware.js';

const router = express.Router();
// All routes in this file are protected and require authentication
router.use(requireAuth);

router.get('/', parsePagination, getNotes);
router.put('/:id', requireNoteOwnership, updateNote, logActivity('UPDATE_NOTE', req => ({ noteId: req.params.id })));
router.delete('/:id', requireNoteOwnership, deleteNote, logActivity('DELETE_NOTE', req => ({ noteId: req.params.id })));

export default router;