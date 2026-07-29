import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

/**
 * Connect to MongoDB
 */
export const connectDB = async () => {
  if (env.MONGODB_SKIP) {
    console.log(
      '[DB] MONGODB_SKIP=true — MongoDB connection skipped. Database routes will return 503.'
    );
    return false;
  }

  const MAX_RETRIES = 5;
  const INITIAL_DELAY = 2000;

  let delay = INITIAL_DELAY;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 45000,
        heartbeatFrequencyMS: 10000,
        maxPoolSize: 10,
        minPoolSize: 2,
      });

      console.log(' MongoDB connected successfully');

      mongoose.connection.on('disconnected', () => {
        console.warn(' MongoDB disconnected');
      });

      mongoose.connection.on('reconnected', () => {
        console.log(' MongoDB reconnected');
      });

      mongoose.connection.on('error', (err) => {
        console.error(' MongoDB Error:', err.message);
      });

      // Graceful shutdown
      process.on('SIGINT', async () => {
        await mongoose.connection.close();
        console.log('MongoDB connection closed.');
        process.exit(0);
      });

      process.on('SIGTERM', async () => {
        await mongoose.connection.close();
        console.log('MongoDB connection closed.');
        process.exit(0);
      });

      return true;
    } catch (err) {
      console.error(
        `[DB] Connection attempt ${attempt}/${MAX_RETRIES} failed`
      );
      console.error(err.message);

      if (attempt < MAX_RETRIES) {
        console.log(
          `[DB] Retrying in ${delay / 1000} seconds...`
        );

        await new Promise((resolve) =>
          setTimeout(resolve, delay)
        );

        delay *= 2;
      }
    }
  }

  const error = new Error(
    `Could not connect to MongoDB after ${MAX_RETRIES} attempts.`
  );

  error.cause =
    'Verify MONGODB_URI, Atlas IP allowlist, firewall settings, and that the database is online.';

  throw error;
};