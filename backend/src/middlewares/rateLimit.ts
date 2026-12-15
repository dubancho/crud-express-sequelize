import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const skip = () => env.NODE_ENV === 'test';
const message = { error: { status: 429, message: 'Too many requests, please try again later' } };

/** General limit for the whole API */
export const apiLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false, message, skip });

/** Brute-force protection on login */
export const loginLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false, message, skip });

/** Writes to the public playground (mock data) */
export const playgroundLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 120, standardHeaders: 'draft-8', legacyHeaders: false, message, skip });

/** Spam protection on the public inquiry form */
export const formLimiter = rateLimit({ windowMs: 60 * 60_000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false, message, skip });
