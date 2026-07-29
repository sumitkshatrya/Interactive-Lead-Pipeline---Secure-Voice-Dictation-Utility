import multer from 'multer';
import { AppError } from '../utils/appError.js';
import { env } from '../config/env.js';


const storage = multer.memoryStorage();


const allowedMimeTypes = [
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/m4a',
  'audio/wav',
  'audio/x-wav',
  'audio/webm',
  'audio/ogg',
  'audio/ogg; codecs=opus',
  'audio/flac',
  'audio/x-flac',
];


const fileFilter = (req, file, cb) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(
      new AppError(
        'Invalid file type. Please upload a valid audio file.',
        400
      ),
      false
    );
  }

  cb(null, true);
};


export const upload = multer({
  storage,

  limits: {
    fileSize: env.MAX_UPLOAD_BYTES || 25 * 1024 * 1024, // Default: 25 MB
    files: 1,
  },

  fileFilter,
});