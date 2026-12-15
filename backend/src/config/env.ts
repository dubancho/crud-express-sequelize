import { existsSync } from 'node:fs';
import { z } from 'zod';

// Load .env if present (Node >= 20.12 has this built in, no dotenv needed)
if (process.env.NODE_ENV !== 'test' && existsSync('.env')) {
  process.loadEnvFile('.env');
}

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_PATH: z.string().default('./data/crud.db'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('2h'),
  ADMIN_EMAIL: z.email(),
  ADMIN_PASSWORD: z.string().min(8, 'ADMIN_PASSWORD must be at least 8 characters'),
  /** Local demos only: hand out an admin session without the login form. Ignored in production. */
  PRESENTATION_MODE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

if (parsed.data.PRESENTATION_MODE && parsed.data.NODE_ENV === 'production') {
  console.warn('PRESENTATION_MODE is ignored in production: the login stays required.');
}

export type Env = typeof env;

export const env = {
  ...parsed.data,
  PRESENTATION_MODE: parsed.data.PRESENTATION_MODE && parsed.data.NODE_ENV !== 'production',
  corsOrigins: parsed.data.CORS_ORIGIN.split(',').map((o) => o.trim()),
};
