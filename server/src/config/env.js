import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
});

/**
 * Throw if a required environment variable is missing.
 */
const required = (key, value) => {
  if (value === undefined || value === null || value === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

/**
 * Parse boolean environment variable.
 */
const parseBoolean = (value, defaultValue = false) => {
  if (value === undefined) return defaultValue;
  return value.toLowerCase() === 'true';
};

/**
 * Parse number environment variable.
 */
const parseNumber = (value, defaultValue) => {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? defaultValue : parsed;
};

const MONGODB_SKIP = parseBoolean(process.env.MONGODB_SKIP);

export const env = {
  // Server
  PORT: parseNumber(process.env.PORT, 5000),

  // MongoDB
  MONGODB_SKIP,

  MONGODB_URI: MONGODB_SKIP
    ? process.env.MONGODB_URI || 'mongodb://localhost:27017/lead-pipeline'
    : required('MONGODB_URI', process.env.MONGODB_URI),

  // JWT
  JWT_SECRET: required('JWT_SECRET', process.env.JWT_SECRET),

  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

  // Admin
  ADMIN_INVITE_CODE: process.env.ADMIN_INVITE_CODE || '',

  // Deepgram
  DEEPGRAM_API_KEY: MONGODB_SKIP
    ? process.env.DEEPGRAM_API_KEY || 'deepgram-placeholder'
    : required('DEEPGRAM_API_KEY', process.env.DEEPGRAM_API_KEY),

  DEEPGRAM_MODEL: process.env.DEEPGRAM_MODEL || 'nova-3',

  // Frontend URL
  CLIENT_ORIGIN:
    process.env.CLIENT_ORIGIN || 'http://localhost:5173',

  // Upload Limit (Default 5 MB)
  MAX_UPLOAD_BYTES: parseNumber(
    process.env.MAX_UPLOAD_BYTES,
    5 * 1024 * 1024
  ),

  // Node Environment
  NODE_ENV: process.env.NODE_ENV || 'development',
};

export default env;