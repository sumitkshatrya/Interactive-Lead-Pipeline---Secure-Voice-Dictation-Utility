import VoiceNote from "../models/VoiceNote.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/appError.js";
import { transcribeAudioBuffer } from "../services/deepgramService.js";

export const transcribe = asyncHandler(async (req, res) => {
  if (!req.file || !req.file.buffer) {
    return res.status(400).json({
      message: "No audio uploaded",
    });
  }

  // 1. Create a note record first to track the attempt.
  const note = await VoiceNote.create({
    userId: req.user.sub,
    transcript: 'Processing...', 
    originalFileName: req.file.originalname || "voice.webm",
  });

  res.locals.newNote = note;

  try {
    // 2. Attempt the transcription.
    const transcript = await transcribeAudioBuffer(req.file.buffer);

    // 3. Update the note with the successful transcript.
    note.transcript = transcript;
    await note.save();

    res.status(201).json({
      success: true,
      message: "Transcription successful",
      note,
    });
  } catch (error) {
    // If the error is a known, client-fixable issue (like no speech),
    // respond gracefully without deleting the note immediately.
    // We will also treat network timeouts (504) as a "known" failure to provide better UX.
    if (error instanceof AppError && (error.statusCode < 500 || error.statusCode === 504)) {
      const errorMessage = error.statusCode === 504 ? 'Could not connect to transcription service.' : error.message;
      note.transcript = `[Transcription Failed: ${errorMessage}]`;
      await note.save();
      return res.status(error.statusCode).json({ message: error.message, note });
    }
    // For unexpected server errors, delete the placeholder and let the global handler manage it.
    await VoiceNote.findByIdAndDelete(note._id);    throw error;
  }
});