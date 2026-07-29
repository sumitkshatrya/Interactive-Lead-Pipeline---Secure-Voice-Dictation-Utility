import VoiceNote from '../models/VoiceNote.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/appError.js';
import { transcribeAudioBuffer } from '../services/deepgramService.js';

/**
 * @desc    Upload audio and transcribe using Deepgram
 * @route   POST /api/transcribe
 * @access  Private
 */
export const transcribe = asyncHandler(async (req, res) => {
  // Validate uploaded file
  if (!req.file || !req.file.buffer) {
    throw new AppError('No audio file uploaded.', 400);
  }

  // Create placeholder note
  const note = await VoiceNote.create({
    userId: req.user.sub,
    transcript: 'Processing...',
    originalFileName: req.file.originalname || 'voice.webm',
  });

  // Make available for activity logger middleware
  res.locals.newNote = note;

  try {
    // Transcribe audio
    const transcript = await transcribeAudioBuffer(req.file.buffer);

    // Save transcript
    note.transcript = transcript;
    await note.save();

    return res.status(201).json({
      success: true,
      message: 'Audio transcribed successfully.',
      note,
    });
  } catch (error) {
    // Expected errors (invalid audio, no speech, timeout, etc.)
    if (error instanceof AppError) {
      note.transcript = `[Transcription Failed: ${error.message}]`;
      await note.save();

      return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message,
        note,
      });
    }

    // Unexpected server errors
    try {
      await VoiceNote.findByIdAndDelete(note._id);
    } catch (deleteError) {
      console.error('Failed to delete placeholder note:', deleteError);
    }

    throw error;
  }
});