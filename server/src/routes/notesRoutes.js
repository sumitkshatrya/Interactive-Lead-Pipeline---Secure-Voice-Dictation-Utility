const express = require('express');
const { getNotes, updateNote, deleteNote } = require('../controllers/notesController');
const { requireAuth } = require('../middleware/requireAuth');
const { logActivity } = require('../middleware/activityLogger');

const router = express.Router();

router.use(requireAuth);

router.route('/').get(getNotes);
router
  .route('/:id')
  .put(logActivity('UPDATE_NOTE', (req) => ({ noteId: req.params.id })), updateNote)
  .delete(logActivity('DELETE_NOTE', (req) => ({ noteId: req.params.id })), deleteNote);

module.exports = router;