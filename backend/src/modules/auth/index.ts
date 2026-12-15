import { env } from '../../config/env.js';
import { createRequireAuth } from '../../middlewares/auth.js';
import { createAuthController } from './auth.controller.js';
import { createAuthRoutes } from './auth.routes.js';
import { type AuthConfig, createAuthService } from './auth.service.js';

/**
 * Wires the auth module. Besides its router it exposes requireAuth, the middleware
 * the other modules receive to protect their admin routes.
 */
export function createAuthModule(config: AuthConfig = env) {
  const service = createAuthService(config);
  const requireAuth = createRequireAuth(service.verify);
  return { router: createAuthRoutes(createAuthController(service), requireAuth), requireAuth, service };
}
