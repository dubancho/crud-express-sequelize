import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import { apiLimiter } from './middlewares/rateLimit.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { inquiryRoutes } from './modules/inquiries/inquiry.routes.js';
import { playgroundRoutes } from './modules/playground/coffee.routes.js';
import { programRoutes } from './modules/programs/program.routes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // --- Security ---------------------------------------------------------
  app.use(helmet()); // secure HTTP headers
  app.use(
    cors({
      origin: env.corsOrigins, // only the frontend may call the API from a browser
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      exposedHeaders: ['Location', 'X-Executed-SQL'],
    }),
  );
  app.use(express.json({ limit: '10kb' })); // reject oversized bodies
  app.use('/api', apiLimiter);

  // --- Routes -----------------------------------------------------------
  app.get('/api', (_req, res) => {
    res.json({
      name: 'Prisma API',
      version: '1.0.0',
      endpoints: {
        health: 'GET /api/health',
        auth: ['POST /api/auth/login', 'GET /api/auth/me'],
        programs: ['GET /api/programs', 'GET /api/programs/:id', 'POST /api/programs', 'PUT /api/programs/:id', 'PATCH /api/programs/:id', 'DELETE /api/programs/:id'],
        inquiries: ['POST /api/inquiries', 'GET /api/inquiries', 'GET /api/inquiries/:id', 'PUT /api/inquiries/:id', 'PATCH /api/inquiries/:id', 'DELETE /api/inquiries/:id'],
        playground: ['GET /api/playground/coffees', 'GET /api/playground/coffees/:id', 'POST /api/playground/coffees', 'PUT /api/playground/coffees/:id', 'DELETE /api/playground/coffees/:id', 'POST /api/playground/coffees/reset'],
      },
    });
  });
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
  });
  app.use('/api/auth', authRoutes);
  app.use('/api/programs', programRoutes);
  app.use('/api/inquiries', inquiryRoutes);
  app.use('/api/playground/coffees', playgroundRoutes);

  // --- Errors -----------------------------------------------------------
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
