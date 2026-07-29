import express from 'express';
import helmet from 'helmet';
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

  // Store database connection status
  app.locals.dbConnected = dbConnected;

  // Security
  app.use(helmet());

  // CORS
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    })
  );

  // Body Parser
  app.use(express.json({ limit: '1mb' }));

  // Rate Limiter
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  // Health Check
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      db: app.locals.dbConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  });

  // API Routes
  app.use('/api/auth', requireDB, authRoutes);
  app.use('/api/leads', requireDB, leadRoutes);
  app.use('/api/transcribe', requireDB, transcribeRoutes);
  app.use('/api/notes', requireDB, notesRoutes);
  app.use('/api/admin', requireDB, requireAdmin, adminRoutes);

  // Root Route
  app.get('/', (req, res) => {
    res.json({
      success: true,
      message: 'Interactive Lead Pipeline Backend is running 🚀',
      health: '/health',
    });
  });

  // 404 for unknown API routes
  app.use(notFound);

  // Error Handler
  app.use(errorHandler);

  return app;
}