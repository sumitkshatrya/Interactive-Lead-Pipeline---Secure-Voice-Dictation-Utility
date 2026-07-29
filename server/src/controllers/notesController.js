import VoiceNote from '../models/VoiceNote.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/appError.js';

/**
 * @desc    Get all voice notes for the logged-in user
 * @route   GET /api/notes
 * @access  Private
 */
export const getNotes = asyncHandler(async (req, res) => {
  const { page, limit, skip } = req.pagination;

  const filter = {
    userId: req.user.sub,
  };

  const [notes, totalNotes] = await Promise.all([
    VoiceNote.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    VoiceNote.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    notes,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalNotes / limit),
      totalNotes,
      limit,
    },
  });
});

/**
 * @desc    Get a single voice note
 * @route   GET /api/notes/:id
 * @access  Private
 */
export const getNoteById = asyncHandler(async (req, res) => {
  const note = await VoiceNote.findOne({
    _id: req.params.id,
    userId: req.user.sub,
  }).lean();

  if (!note) {
    throw new AppError('Voice note not found.', 404);
  }

  res.status(200).json({
    success: true,
    note,
  });
});

/**
 * @desc    Update transcript
 * @route   PUT /api/notes/:id
 * @access  Private
 */
export const updateNote = asyncHandler(async (req, res) => {
  const { transcript } = req.body;

  if (
    typeof transcript !== 'string' ||
    transcript.trim().length === 0
  ) {
    throw new AppError(
      'Transcript is required and must be a non-empty string.',
      400
    );
  }

  // req.note is attached by requireNoteOwnership middleware
  req.note.transcript = transcript.trim();

  const updatedNote = await req.note.save();

  res.status(200).json({
    success: true,
    message: 'Voice note updated successfully.',
    note: updatedNote,
  });
});

/**
 * @desc    Delete a voice note
 * @route   DELETE /api/notes/:id
 * @access  Private
 */
export const deleteNote = asyncHandler(async (req, res) => {
  // req.note comes from requireNoteOwnership middleware
  await req.note.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Voice note deleted successfully.',
  });
});