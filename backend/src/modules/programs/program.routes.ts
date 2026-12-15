import { type RequestHandler, Router } from 'express';
import type { ProgramController } from './program.controller.js';

/**
 * /api/programs
 *   GET    /       public  – list (paginated: ?page=1&limit=20)
 *   GET    /:id    public  – one program
 *   POST   /       admin   – create
 *   PUT    /:id    admin   – replace
 *   PATCH  /:id    admin   – partial update
 *   DELETE /:id    admin   – delete
 */
export function createProgramRoutes(c: ProgramController, requireAuth: RequestHandler) {
  return Router()
    .get('/', c.list)
    .get('/:id', c.get)
    .post('/', requireAuth, c.create)
    .put('/:id', requireAuth, c.replace)
    .patch('/:id', requireAuth, c.patch)
    .delete('/:id', requireAuth, c.remove);
}
