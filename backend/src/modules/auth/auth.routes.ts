import { type RequestHandler, Router } from 'express';
import { loginLimiter } from '../../middlewares/rateLimit.js';
import type { AuthController } from './auth.controller.js';

/**
 * /api/auth
 *   POST /login         – exchange admin credentials for a JWT
 *   GET  /me            – who the current token belongs to
 *   POST /presentation  – admin session without the login form, only when
 *                         PRESENTATION_MODE=true (never in production)
 */
export function createAuthRoutes(c: AuthController, requireAuth: RequestHandler) {
  return Router()
    .post('/login', loginLimiter, c.login)
    .post('/presentation', c.presentation)
    .get('/me', requireAuth, c.me);
}
