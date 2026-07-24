const { createApp } = require('./app');
const { connectDB, provisionAdmin } = require('./config/db');

const PORT = process.env.PORT || 5000;
let dbConnected = false;

async function start() {
  try {
    dbConnected = await connectDB();
    if (dbConnected) {
      // eslint-disable-next-line no-console
      console.log('[Server] MongoDB connected successfully');
    } else {
      // eslint-disable-next-line no-console
      console.log('[Server] Starting in offline mode — DB-dependent routes will return 503.');
    }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[Server] Could not connect to MongoDB:', err.message);
    // eslint-disable-next-line no-console
    console.warn('[Server] Starting anyway — DB-dependent routes will return 503.');
  }

  const app = createApp(dbConnected);

  const server = app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on port ${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      // eslint-disable-next-line no-console
      console.error(`Port ${PORT} is already in use. Stop the process using it or set a different PORT.`);
    } else {
      // eslint-disable-next-line no-console
      console.error('Server listen error:', err);
    }
    process.exit(1);
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server:', err);
  process.exit(1);
});
