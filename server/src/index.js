import { createApp } from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;
let dbConnected = false;

async function start() {
  try {
    dbConnected = await connectDB();

    if (dbConnected) {
      console.log('[Server] MongoDB connected successfully');
    } else {
      console.log(
        '[Server] Starting in offline mode — DB-dependent routes will return 503.'
      );
    }
  } catch (err) {
    console.warn('[Server] Could not connect to MongoDB:', err.message);
    console.warn(
      '[Server] Starting anyway — DB-dependent routes will return 503.'
    );
  }

  const app = createApp(dbConnected);

  const server = app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });

  // 5 minutes
  server.timeout = 300000;

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${PORT} is already in use. Stop the process using it or set a different PORT.`
      );
    } else {
      console.error('Server listen error:', err);
    }

    process.exit(1);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});