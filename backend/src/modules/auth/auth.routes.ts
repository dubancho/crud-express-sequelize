import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middlewares/auth.js';
import { loginLimiter } from '../../middlewares/rateLimit.js';
import { authService } from './auth.service.js';

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(200),
});

/**
 * /api/auth
 *   POST /login  – exchange admin credentials for a JWT
 *   GET  /me     – who the current token belongs to
 *   POST /presentation – admin session without the login form, only when
 *                        PRESENTATION_MODE=true (never in production)
 */
export const authRoutes = Router()
  .post('/login', loginLimiter, (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    res.json({ data: authService.login(email, password) });
  })
  .post('/presentation', (_req, res) => {
    res.json({ data: authService.presentation() });
  })
  .get('/me', requireAuth, (_req, res) => {
    res.json({ data: res.locals.user });
  });
