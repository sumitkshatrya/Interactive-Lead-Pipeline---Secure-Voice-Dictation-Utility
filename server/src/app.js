const express = require('express');
const helmet = require('helmet');
const path = require('path');
const { fileURLToPath } = require('url');
const cors = require('cors'); // You might need to adjust this for production
const rateLimit = require('express-rate-limit');
const { CLIENT_ORIGIN } = require('./config/env');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { requireAdmin } = require('./middleware/requireAdmin.js');
const { requireDB } = require('./middleware/databaseMiddleware');

const authRoutes = require('./routes/authRoutes');
const leadRoutes = require('./routes/leadRoutes');
const transcribeRoutes = require('./routes/transcribeRoutes');
const notesRoutes = require('./routes/notesRoutes');
const adminRoutes = require('./routes/adminRoutes');

function createApp(dbConnected = false) {
  const app = express();

  // Share DB connection state across the app
  app.locals.dbConnected = dbConnected;

  app.use(helmet());
  app.use(
    cors({
      origin: CLIENT_ORIGIN || 'https://interactive-lead-pipeline-secure-voice-qjwp.onrender.com',
      credentials: true
    })
  );

  app.use(express.json({ limit: '1mb' }));

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  // Health check — reports DB connectivity status
  app.get('/health', (req, res) =>
    res.json({
      status: 'ok',
      db: app.locals.dbConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString()
    })
  );

  // Auth route does not require DB (hardcoded credentials)
  app.use('/api/auth', authRoutes);

  // Protected routes that require database
  app.use('/api/transcribe', requireDB, transcribeRoutes);
  app.use('/api/notes', requireDB, notesRoutes);

  // Admin routes — require admin role + DB
  app.use('/api/admin', requireDB, requireAdmin, adminRoutes);

  // Lead routes can be public or authenticated
  app.use('/api/leads', requireDB, leadRoutes);

  // --- Serve React App in Production ---
  if (process.env.NODE_ENV === 'production') {
    const clientBuildPath = path.resolve(__dirname, '../../client/dist');
    app.use(express.static(clientBuildPath));

    // For any other request, serve the React app's index.html
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(clientBuildPath, 'index.html'));
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
