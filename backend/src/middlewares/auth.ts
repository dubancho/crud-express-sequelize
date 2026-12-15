import type { NextFunction, Request, Response } from 'express';
import { authService } from '../modules/auth/auth.service.js';
import { HttpError } from '../utils/HttpError.js';

/** Requires a valid `Authorization: Bearer <jwt>` header. Puts the payload in res.locals.user. */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw HttpError.unauthorized();
  res.locals.user = authService.verify(token);
  next();
}
