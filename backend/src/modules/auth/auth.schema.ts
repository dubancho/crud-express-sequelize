import { z } from 'zod';

/** Body accepted by POST /api/auth/login */
export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(200),
});

/** Claims stored in the JWT. */
export interface TokenPayload {
  sub: string;
  role: 'admin';
}
