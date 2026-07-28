import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const required = (name, value) => {
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_SKIP = process.env.MONGODB_SKIP === 'true';

export const env = {
  PORT: process.env.PORT || 5000,
  MONGODB_URI: MONGODB_SKIP ? (MONGODB_URI || 'mongodb://localhost:27017/lead-pipeline') : required('MONGODB_URI', MONGODB_URI),
  MONGODB_SKIP,
  JWT_SECRET: required('JWT_SECRET', process.env.JWT_SECRET),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  ADMIN_INVITE_CODE: process.env.ADMIN_INVITE_CODE,
  DEEPGRAM_API_KEY: process.env.DEEPGRAM_API_KEY || (MONGODB_SKIP ? 'deepgram-placeholder' : required('DEEPGRAM_API_KEY', process.env.DEEPGRAM_API_KEY)),
  DEEPGRAM_MODEL: process.env.DEEPGRAM_MODEL || 'nova-3',
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  MAX_UPLOAD_BYTES: parseInt(process.env.MAX_UPLOAD_BYTES || '5242880', 10)
};

export default env;
