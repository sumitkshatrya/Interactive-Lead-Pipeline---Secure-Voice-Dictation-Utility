const mongoose = require('mongoose');
const { MONGODB_URI, MONGODB_SKIP } = require('./env');

async function connectDB() {
  mongoose.set('strictQuery', true);

  if (MONGODB_SKIP) {
    // eslint-disable-next-line no-console
    console.log('[DB] MONGODB_SKIP=true — skipping MongoDB connection. API endpoints that require DB will return 503.');
    return false;
  }

  const MAX_RETRIES = 3;
  const RETRY_DELAY_MS = 2000;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await mongoose.connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000
      });
      // eslint-disable-next-line no-console
      console.log('MongoDB connected');
      return true;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`[DB] Connection attempt ${attempt}/${MAX_RETRIES} failed: ${err.message}`);
      if (attempt < MAX_RETRIES) {
        // eslint-disable-next-line no-console
        console.log(`[DB] Retrying in ${RETRY_DELAY_MS / 1000}s...`);
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
      }
    }
  }

  // All retries exhausted — throw so index.js can decide how to handle
  const finalError = new Error(`Could not connect to MongoDB after ${MAX_RETRIES} attempts.`);
  finalError.cause = `Ensure the database is running. If using a cloud provider like Atlas, check that your current IP address is on the allowlist. Firewalls can also cause connection timeouts. For offline development, you can set MONGODB_SKIP=true in your .env file.`;
  throw finalError;
}

module.exports = { connectDB };
