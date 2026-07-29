import VoiceNote from '../models/VoiceNote.js';
import { asyncHandler } from '../utils/asyncHandler.js';


export const requireNoteOwnership = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

 
  const note = await VoiceNote.findById(id);

  if (!note) {
    return res.status(404).json({
      success: false,
      message: 'Voice note not found.',
    });
  }

  
  req.note = note;

 
  if (req.user?.role === 'admin') {
    return next();
  }


  if (note.userId.toString() !== req.user?.sub) {
    return res.status(403).json({
      success: false,
      message: 'You are not authorized to access this voice note.',
    });
  }

  next();
});