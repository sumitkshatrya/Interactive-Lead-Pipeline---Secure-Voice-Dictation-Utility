import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);

  if (env.MONGODB_SKIP) {
    console.log('[DB] MONGODB_SKIP=true — skipping MongoDB connection. API endpoints that require DB will return 503.');
    return false;
  }

  const MAX_RETRIES = 5; // Increased max retries
  let currentRetryDelay = 2000; // Initial delay

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 45000,
        heartbeatFrequencyMS: 10000,
      });
      // eslint-disable-next-line no-console
      console.log('MongoDB connected');
      return true;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`[DB] Connection attempt ${attempt}/${MAX_RETRIES} failed: ${err.message}`);
      if (attempt < MAX_RETRIES) {
        // eslint-disable-next-line no-console
        console.log(`[DB] Retrying in ${currentRetryDelay / 1000}s...`);
        await new Promise((r) => setTimeout(r, currentRetryDelay));
        currentRetryDelay *= 2; // Exponential backoff
      }
    }
  }

  // All retries exhausted — throw so index.js can decide how to handle
  const finalError = new Error(`Could not connect to MongoDB after ${MAX_RETRIES} attempts.`);
  finalError.cause = `Ensure the database is running. If using a cloud provider like Atlas, check that your current IP address is on the allowlist. Firewalls can also cause connection timeouts. For offline development, you can set MONGODB_SKIP=true in your .env file.`;
  throw finalError;
}
