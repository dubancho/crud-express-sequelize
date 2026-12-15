import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import { apiLimiter } from './middlewares/rateLimit.js';
import { createAuthModule } from './modules/auth/index.js';
import { createInquiriesModule } from './modules/inquiries/index.js';
import { createPlaygroundModule } from './modules/playground/index.js';
import { createProgramsModule } from './modules/programs/index.js';

/** Public index of the API, served at GET /api. */
const ENDPOINTS = {
  health: 'GET /api/health',
  auth: ['POST /api/auth/login', 'GET /api/auth/me', 'POST /api/auth/presentation'],
  programs: ['GET /api/programs', 'GET /api/programs/:id', 'POST /api/programs', 'PUT /api/programs/:id', 'PATCH /api/programs/:id', 'DELETE /api/programs/:id'],
  inquiries: ['POST /api/inquiries', 'GET /api/inquiries', 'GET /api/inquiries/:id', 'PUT /api/inquiries/:id', 'PATCH /api/inquiries/:id', 'DELETE /api/inquiries/:id'],
  playground: ['GET /api/playground/coffees', 'GET /api/playground/coffees/:id', 'POST /api/playground/coffees', 'PUT /api/playground/coffees/:id', 'DELETE /api/playground/coffees/:id', 'POST /api/playground/coffees/reset'],
};

/**
 * Builds the Express application. This is the composition root: the only place where
 * the modules are created and wired together (auth hands requireAuth to the others).
 */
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

  // --- Modules ----------------------------------------------------------
  const auth = createAuthModule();
  const programs = createProgramsModule({ requireAuth: auth.requireAuth });
  const inquiries = createInquiriesModule({ requireAuth: auth.requireAuth });
  const playground = createPlaygroundModule();

  // --- Routes -----------------------------------------------------------
  app.get('/api', (_req, res) => {
    res.json({ name: 'CRUD API', version: '1.0.0', endpoints: ENDPOINTS });
  });
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
  });
  app.use('/api/auth', auth.router);
  app.use('/api/programs', programs.router);
  app.use('/api/inquiries', inquiries.router);
  app.use('/api/playground/coffees', playground.router);

  // --- Errors -----------------------------------------------------------
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
