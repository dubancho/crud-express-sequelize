import { Router } from 'express';
import { playgroundLimiter } from '../../middlewares/rateLimit.js';
import { exposeExecutedSql } from '../../middlewares/sqlTrace.js';
import type { CoffeeController } from './coffee.controller.js';

/**
 * /api/playground/coffees: a public sandbox with mock data so visitors can try
 * GET, POST, PUT and DELETE live. It is a separate table, so it never touches
 * programs or inquiries. Writes are rate limited and the table is capped.
 *   GET    /        list
 *   GET    /:id     one coffee
 *   POST   /        create
 *   PUT    /:id     replace every field
 *   DELETE /:id     delete
 *   POST   /reset   restore the mock data
 * Every answer carries the SQL it ran in the X-Executed-SQL header (see sqlTrace.ts).
 */
export function createCoffeeRoutes(c: CoffeeController) {
  return Router()
    .use(exposeExecutedSql)
    .get('/', c.list)
    .get('/:id', c.get)
    .post('/reset', playgroundLimiter, c.reset)
    .post('/', playgroundLimiter, c.create)
    .put('/:id', playgroundLimiter, c.replace)
    .delete('/:id', playgroundLimiter, c.remove);
}
