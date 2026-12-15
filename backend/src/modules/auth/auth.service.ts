import { createHash, timingSafeEqual } from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { Env } from '../../config/env.js';
import { HttpError } from '../../utils/HttpError.js';
import type { TokenPayload } from './auth.schema.js';

/** The settings authentication needs, injected instead of read from the global config. */
export type AuthConfig = Pick<Env, 'ADMIN_EMAIL' | 'ADMIN_PASSWORD' | 'JWT_SECRET' | 'JWT_EXPIRES_IN' | 'PRESENTATION_MODE'>;

/** Compares two strings in constant time so response timing does not leak them. */
function safeEqual(a: string, b: string): boolean {
  const hash = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

/** Issues and verifies admin JWTs (HS256). */
export function createAuthService(config: AuthConfig) {
  function issue() {
    const payload: TokenPayload = { sub: config.ADMIN_EMAIL, role: 'admin' };
    const token = jwt.sign(payload, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRES_IN as SignOptions['expiresIn'],
      algorithm: 'HS256',
    });
    return { token, tokenType: 'Bearer', expiresIn: config.JWT_EXPIRES_IN };
  }

  return {
    login(email: string, password: string) {
      const emailOk = safeEqual(email.toLowerCase(), config.ADMIN_EMAIL.toLowerCase());
      const passwordOk = safeEqual(password, config.ADMIN_PASSWORD);
      if (!emailOk || !passwordOk) throw HttpError.unauthorized('Invalid email or password');
      return issue();
    },

    /** Presentation mode: an admin session without credentials, only when the config allows it. */
    presentation() {
      if (!config.PRESENTATION_MODE) return { enabled: false as const };
      return { enabled: true as const, email: config.ADMIN_EMAIL, ...issue() };
    },

    verify(token: string): TokenPayload {
      try {
        return jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'] }) as TokenPayload;
      } catch {
        throw HttpError.unauthorized('Invalid or expired token');
      }
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
