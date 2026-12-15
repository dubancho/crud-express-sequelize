import type { Request, Response } from 'express';
import { loginSchema } from './auth.schema.js';
import type { AuthService } from './auth.service.js';

/** HTTP layer for authentication. */
export function createAuthController(service: AuthService) {
  return {
    login(req: Request, res: Response) {
      const { email, password } = loginSchema.parse(req.body);
      res.json({ data: service.login(email, password) });
    },

    presentation(_req: Request, res: Response) {
      res.json({ data: service.presentation() });
    },

    /** The token's claims, put in res.locals.user by requireAuth. */
    me(_req: Request, res: Response) {
      res.json({ data: res.locals.user });
    },
  };
}

export type AuthController = ReturnType<typeof createAuthController>;
