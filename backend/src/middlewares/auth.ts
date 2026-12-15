import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { HttpError } from '../utils/HttpError.js';

/**
 * Builds the middleware that requires a valid `Authorization: Bearer <jwt>` header.
 * It receives the verification function, so it does not depend on how tokens are made.
 * The token's claims end up in res.locals.user.
 */
export function createRequireAuth(verify: (token: string) => unknown): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) throw HttpError.unauthorized();
    res.locals.user = verify(token);
    next();
  };
}
