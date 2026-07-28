import express from 'express';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { requireAdmin } from './middleware/requireAdmin.js';
import { requireDB } from './middleware/databaseMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import transcribeRoutes from './routes/transcribeRoutes.js';
import notesRoutes from './routes/notesRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp(dbConnected = false) {
  const app = express();

  // Share DB connection state across the app
  app.locals.dbConnected = dbConnected;

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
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

  // Auth routes require the database to find or create users.
  app.use('/api/auth', requireDB, authRoutes);

  // Protected routes that require database
  app.use('/api/transcribe', requireDB, transcribeRoutes);
  app.use('/api/notes', requireDB, notesRoutes);

  // Admin routes — require admin role + DB
  app.use('/api/admin', requireDB, requireAdmin, adminRoutes);

  // Lead routes can be public or authenticated
  app.use('/api/leads', requireDB, leadRoutes);

  // --- Serve React App in Production ---
  if (process.env.NODE_ENV === 'production') {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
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
