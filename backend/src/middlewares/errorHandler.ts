import type { NextFunction, Request, Response } from 'express';
import { UniqueConstraintError, ValidationError as OrmValidationError } from 'sequelize';
import { ZodError } from 'zod';
import { HttpError } from '../utils/HttpError.js';

/** 404 for any route that did not match. */
export function notFound(req: Request, _res: Response, next: NextFunction) {
  next(HttpError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

/**
 * Turns every thrown error into a consistent JSON body:
 *   { "error": { "status": 400, "message": "...", "details": [...] } }
 * Internal errors never leak stack traces to the client.
 */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        status: 400,
        message: 'Validation failed',
        details: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
      },
    });
    return;
  }

  // Constraints enforced by the ORM / database (a second line of defence after Zod)
  if (err instanceof UniqueConstraintError) {
    res.status(409).json({
      error: { status: 409, message: 'Duplicate value', details: err.errors.map((e) => ({ field: e.path, message: e.message })) },
    });
    return;
  }
  if (err instanceof OrmValidationError) {
    res.status(400).json({
      error: { status: 400, message: 'Validation failed', details: err.errors.map((e) => ({ field: e.path, message: e.message })) },
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({ error: { status: err.status, message: err.message, details: err.details } });
    return;
  }

  // Malformed JSON body sent by the client
  if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
    res.status(400).json({ error: { status: 400, message: 'Malformed JSON body' } });
    return;
  }

  // Body larger than the limit
  if (typeof err === 'object' && err !== null && 'type' in err && err.type === 'entity.too.large') {
    res.status(413).json({ error: { status: 413, message: 'Request body too large' } });
    return;
  }

  console.error(err);
  res.status(500).json({ error: { status: 500, message: 'Internal server error' } });
}
