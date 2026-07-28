import VoiceNote from '../models/VoiceNote.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * @desc    Get all notes for the logged-in user
 * @route   GET /api/notes
 * @access  Private
 */
export const getNotes = asyncHandler(async (req, res) => {
  const { page, limit, skip } = req.pagination;

  const query = { userId: req.user.sub };

  const totalNotes = await VoiceNote.countDocuments(query);
  const notes = await VoiceNote.find(query)
    .sort({ createdAt: -1 }) // It's good practice to sort before skip/limit
    .skip(skip)
    .limit(limit);

  res.json({
    notes,
    currentPage: page,
    totalPages: Math.ceil(totalNotes / limit),
    limit,
    totalNotes,
  });
});

/**
 * @desc    Update a note's transcript
 * @route   PUT /api/notes/:id
 * @access  Private
 */
export const updateNote = asyncHandler(async (req, res) => {
  const { transcript } = req.body;
  if (typeof transcript !== 'string') {
    return res.status(400).json({ message: 'Invalid transcript provided.' });
  }

  // The note is attached to req by the requireNoteOwnership middleware
  req.note.transcript = transcript;
  const updatedNote = await req.note.save();

  res.json({ message: 'Note updated successfully', note: updatedNote });
});

/**
 * @desc    Delete a note
 * @route   DELETE /api/notes/:id
 * @access  Private
 */
export const deleteNote = asyncHandler(async (req, res) => {
  // Using findByIdAndDelete is more efficient as it's a single DB operation
  await VoiceNote.findByIdAndDelete(req.params.id);

  res.json({ message: 'Note deleted successfully' });
});