import type { NextFunction, Request, Response } from 'express';
import { sqlTrace } from '../db/database.js';

export const SQL_HEADER = 'X-Executed-SQL';

/**
 * Sends back, in the X-Executed-SQL header, the SQL statements Sequelize ran on SQLite
 * for this request (base64 of a JSON array). The live demo uses it to show every
 * INSERT, UPDATE and DELETE as it reaches the database. Only for the playground routes.
 */
export function exposeExecutedSql(_req: Request, res: Response, next: NextFunction) {
  const statements: string[] = [];
  const end = res.end.bind(res) as (...args: unknown[]) => Response;
  res.end = ((...args: unknown[]) => {
    if (!res.headersSent) {
      const trimmed = statements.slice(-10).map((s) => (s.length > 800 ? `${s.slice(0, 800)}…` : s));
      res.setHeader(SQL_HEADER, Buffer.from(JSON.stringify(trimmed)).toString('base64'));
    }
    return end(...args);
  }) as Response['end'];
  sqlTrace.run(statements, () => next());
}
