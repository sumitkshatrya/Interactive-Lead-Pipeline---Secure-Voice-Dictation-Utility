const VoiceNote = require('../models/VoiceNote');
const { asyncHandler } = require('../utils/asyncHandler');

/**
 * @desc    Get all notes for the logged-in user
 * @route   GET /api/notes
 * @access  Private
 */
const getNotes = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 6; // Default to 6 notes per page
  const skip = (page - 1) * limit;

  const query = { userId: req.user.sub };

  const totalNotes = await VoiceNote.countDocuments(query);
  const notes = await VoiceNote.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json({
    notes,
    currentPage: page,
    totalPages: Math.ceil(totalNotes / limit),
    totalNotes
  });
});

/**
 * @desc    Update a note's transcript
 * @route   PUT /api/notes/:id
 * @access  Private
 */
const updateNote = asyncHandler(async (req, res) => {
  const { transcript } = req.body;
  if (typeof transcript !== 'string') {
    return res.status(400).json({ message: 'Invalid transcript provided.' });
  }

  const note = await VoiceNote.findById(req.params.id);

  if (!note) {
    return res.status(404).json({ message: 'Note not found.' });
  }

  // Ensure the user owns the note (or is an admin)
  if (note.userId.toString() !== req.user.sub && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to update this note.' });
  }

  note.transcript = transcript;
  const updatedNote = await note.save();

  res.json({ message: 'Note updated successfully', note: updatedNote });
});

/**
 * @desc    Delete a note
 * @route   DELETE /api/notes/:id
 * @access  Private
 */
const deleteNote = asyncHandler(async (req, res) => {
  const note = await VoiceNote.findById(req.params.id);

  if (!note) {
    return res.status(404).json({ message: 'Note not found.' });
  }

  // Ensure the user owns the note (or is an admin)
  if (note.userId.toString() !== req.user.sub && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to delete this note.' });
  }

  // Using findByIdAndDelete is more efficient as it's a single DB operation
  await VoiceNote.findByIdAndDelete(req.params.id);

  res.json({ message: 'Note deleted successfully' });
});

module.exports = { getNotes, updateNote, deleteNote };