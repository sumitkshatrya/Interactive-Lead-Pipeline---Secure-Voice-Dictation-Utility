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

  // Security Headers
  app.use(helmet());

  // Allowed Frontend Origins
  const allowedOrigins = [
    'http://localhost:5173',
    'https://interactive-lead-pipeline-secure-voice-qjwp.onrender.com',
  ];

  // CORS Configuration
  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests without Origin (Postman, curl, mobile apps)
        if (!origin) {
          return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        console.warn(`Blocked CORS request from: ${origin}`);

        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
      ],
    })
  );

  // Handle preflight requests
  app.options('*', cors());

  // Body Parser
  app.use(
    express.json({
      limit: '1mb',
    })
  );

  app.use(
    express.urlencoded({
      extended: true,
    })
  );

  // Rate Limiter
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: 'Too many requests. Please try again later.',
      },
    })
  );

  // Health Check
  app.get('/health', (req, res) => {
    res.status(200).json({
      success: true,
      status: 'ok',
      database: app.locals.dbConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    });
  });

  // Root Route
  app.get('/', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Interactive Lead Pipeline Backend is running 🚀',
      version: '1.0.0',
      health: '/health',
    });
  });

  // API Routes
  app.use('/api/auth', requireDB, authRoutes);
  app.use('/api/leads', requireDB, leadRoutes);
  app.use('/api/transcribe', requireDB, transcribeRoutes);
  app.use('/api/notes', requireDB, notesRoutes);
  app.use('/api/admin', requireDB, requireAdmin, adminRoutes);

  // 404 Handler
  app.use(notFound);

  // Global Error Handler
  app.use(errorHandler);

  return app;
}
