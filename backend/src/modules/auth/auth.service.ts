import { createHash, timingSafeEqual } from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { HttpError } from '../../utils/HttpError.js';

export interface TokenPayload {
  sub: string;
  role: 'admin';
}

/** Compares two strings in constant time so response timing does not leak them. */
function safeEqual(a: string, b: string): boolean {
  const hash = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export const authService = {
  login(email: string, password: string) {
    const emailOk = safeEqual(email.toLowerCase(), env.ADMIN_EMAIL.toLowerCase());
    const passwordOk = safeEqual(password, env.ADMIN_PASSWORD);
    if (!emailOk || !passwordOk) throw HttpError.unauthorized('Invalid email or password');
    return this.issue();
  },

  /** Presentation mode: an admin session without credentials, only when the .env allows it. */
  presentation() {
    if (!env.PRESENTATION_MODE) return { enabled: false as const };
    return { enabled: true as const, email: env.ADMIN_EMAIL, ...this.issue() };
  },

  issue() {
    const payload: TokenPayload = { sub: env.ADMIN_EMAIL, role: 'admin' };
    const token = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
      algorithm: 'HS256',
    });
    return { token, tokenType: 'Bearer', expiresIn: env.JWT_EXPIRES_IN };
  },

  verify(token: string): TokenPayload {
    try {
      return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) as TokenPayload;
    } catch {
      throw HttpError.unauthorized('Invalid or expired token');
    }
  },
};
