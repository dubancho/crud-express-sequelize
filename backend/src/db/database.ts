import { AsyncLocalStorage } from 'node:async_hooks';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { Sequelize } from 'sequelize';
import { env } from '../config/env.js';

/**
 * ORM connection (Sequelize) to a local SQLite database file.
 * The models in src/modules/<resource>/<resource>.model.ts are registered on it,
 * and Sequelize generates every SQL statement: no hand-written queries anywhere.
 */
if (env.DATABASE_PATH !== ':memory:') mkdirSync(dirname(env.DATABASE_PATH), { recursive: true });

/**
 * Collects the SQL that Sequelize runs while one request is handled, when a route asks
 * for it (the live demo shows it). Each request gets its own list through AsyncLocalStorage.
 */
export const sqlTrace = new AsyncLocalStorage<string[]>();

export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: env.DATABASE_PATH,
  logQueryParameters: true,
  logging: (sql) => {
    sqlTrace.getStore()?.push(sql.replace(/^Executing \([^)]*\): /, ''));
    if (env.NODE_ENV === 'development') console.log(`[orm] ${sql}`);
  },
  define: {
    underscored: true, // createdAt -> created_at, iconUrl -> icon_url in the tables
    timestamps: true, // created_at / updated_at maintained by the ORM
  },
});
