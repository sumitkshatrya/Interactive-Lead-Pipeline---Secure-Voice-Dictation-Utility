import express from 'express';
import multer from 'multer';
import { transcribe } from '../controllers/transcribeController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { env } from '../config/env.js';
import { logActivity } from '../middleware/activityLogger.js';

const router = express.Router();
const storage = multer.memoryStorage();
const allowedAudioTypes = new Set([
  'audio/webm', 'audio/wav', 'audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/x-m4a', 'audio/aac', 'audio/flac'
]);
const upload = multer({
  storage,
  limits: { fileSize: env.MAX_UPLOAD_BYTES },
  fileFilter: (req, file, callback) => {
    const mimeType = file.mimetype.split(';', 1)[0].toLowerCase();
    if (!allowedAudioTypes.has(mimeType)) {
      const error = new Error('Unsupported audio format. Upload WebM, WAV, MP3, MP4, OGG, M4A, AAC, or FLAC audio.');
      error.statusCode = 415;
      return callback(error);
    }
    return callback(null, true);
  }
});

// Health check endpoint to verify Deepgram API configuration
router.get('/health', (req, res) => {
  if (!env.DEEPGRAM_API_KEY || env.DEEPGRAM_API_KEY === 'deepgram-placeholder') {
    return res.status(503).json({ 
      status: 'unavailable', 
      message: 'Deepgram API is not configured. Please set DEEPGRAM_API_KEY in .env' 
    });
  }
  res.json({ status: 'ok', message: 'Deepgram service is configured' });
});

router.post('/', requireAuth, upload.single('audio'), transcribe, logActivity('CREATE_TRANSCRIPTION', req => ({ noteId: req.res.locals.newNote?._id })));

export default router;
