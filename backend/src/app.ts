import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { config } from './config';
import authRouter from './routes/auth';
import uploadsRouter from './routes/uploads';
import designRouter from './routes/design';
import tryonRouter from './routes/tryon';
import stylistRouter from './routes/stylist';
import wardrobeRouter from './routes/wardrobe';
import ordersRouter from './routes/orders';
import userRouter from './routes/user';
import adminRouter from './routes/admin';
import { errorHandler, notFound } from './middleware/errorHandler';
import { aiStatus } from './services/ai';

const pkg = require('../package.json') as { version: string };

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY) app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : process.env.TRUST_PROXY);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' }, // the mobile app loads images from this server
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'blob:'],
          connectSrc: ["'self'"],
        },
      },
    })
  );

  // CORS: native apps send no Origin. Browsers must come from an allowed origin (any origin in development).
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || !config.isProduction || config.corsOrigins.includes(origin)) return cb(null, true);
        return cb(null, false);
      },
    })
  );

  app.use(express.json({ limit: '1mb' }));

  const limiter = (windowMin: number, max: number) =>
    rateLimit({
      windowMs: windowMin * 60_000,
      limit: config.isTest ? 10_000 : max,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { success: false, error: 'Too many requests. Please wait a moment and try again.' },
    });

  // ---------------------------------------------------------------- static files
  const publicDir = path.join(__dirname, '../public');
  app.use('/assets', express.static(path.join(publicDir, 'assets'), { maxAge: '7d' }));
  app.use('/uploads', express.static(config.uploadsDir, { maxAge: '30d', index: false, dotfiles: 'deny' }));
  app.use('/admin', express.static(path.join(publicDir, 'admin')));

  // Web build of the mobile app (created by `npm run build:web` in mobile/)
  const webDir = path.join(publicDir, 'app');
  app.use('/app', express.static(webDir));
  app.get(/^\/app(\/.*)?$/, (_req, res, next) => {
    const index = path.join(webDir, 'index.html');
    if (fs.existsSync(index)) return res.sendFile(index);
    next();
  });
  app.get('/', (_req, res) => res.redirect('/app'));

  // ---------------------------------------------------------------- health
  app.get('/health', (_req, res) => {
    const dbUp = mongoose.connection.readyState === 1;
    res.status(dbUp ? 200 : 503).json({
      status: dbUp ? 'healthy' : 'degraded',
      database: dbUp ? 'connected' : 'disconnected',
      brand: 'VALOIR ATELIER',
      version: pkg.version,
      ai: aiStatus(),
      timestamp: new Date().toISOString(),
    });
  });

  // ---------------------------------------------------------------- API
  app.use('/api', limiter(15, 600));
  app.use('/api/auth/login', limiter(15, 20));
  app.use('/api/auth/register', limiter(60, 10));
  app.use(['/api/auth/forgot-password', '/api/auth/verify-otp', '/api/auth/reset-password'], limiter(15, 10));
  const genLimiter = limiter(10, 60); // AI generation is expensive
  app.use(['/api/design', '/api/tryon', '/api/stylist'], (req, res, next) => (req.method === 'POST' ? genLimiter(req, res, next) : next()));

  app.use('/api/auth', authRouter);
  app.use('/api/uploads', limiter(15, 100), uploadsRouter);
  app.use('/api/design', designRouter);
  app.use('/api/tryon', tryonRouter);
  app.use('/api/stylist', stylistRouter);
  app.use('/api/wardrobe', wardrobeRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/user', userRouter);
  app.use('/api/admin', adminRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
