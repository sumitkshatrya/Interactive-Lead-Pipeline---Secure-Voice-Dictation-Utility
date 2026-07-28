import multer from 'multer';
import { env } from '../config/env.js';

const storage = multer.memoryStorage();

export const upload = multer({
  storage: storage,
  limits: {
    fileSize: env.MAX_UPLOAD_BYTES,
  },
});