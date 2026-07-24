const express = require('express');
const router = express.Router();
const { getNotes, deleteNote } = require('../controllers/notesController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', requireAuth, getNotes);
router.delete('/:id', requireAuth, deleteNote);

module.exports = router;

