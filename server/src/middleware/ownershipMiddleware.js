import VoiceNote from '../models/VoiceNote.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Middleware to ensure the requesting user owns the note or is an admin.
 */
export const requireNoteOwnership = asyncHandler(async (req, res, next) => {
  const note = await VoiceNote.findById(req.params.id);

  if (!note) {
    return res.status(404).json({ message: 'Note not found.' });
  }

  // Attach the note to the request object to avoid a second database lookup in the controller.
  req.note = note;

  if (note.userId.toString() !== req.user.sub && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to modify this note.' });
  }

  next();
});