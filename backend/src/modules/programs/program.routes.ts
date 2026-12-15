import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import { programController as c } from './program.controller.js';

/**
 * /api/programs
 *   GET    /       public  – list (paginated: ?page=1&limit=20)
 *   GET    /:id    public  – one program
 *   POST   /       admin   – create
 *   PUT    /:id    admin   – replace
 *   PATCH  /:id    admin   – partial update
 *   DELETE /:id    admin   – delete
 */
export const programRoutes = Router()
  .get('/', c.list)
  .get('/:id', c.get)
  .post('/', requireAuth, c.create)
  .put('/:id', requireAuth, c.replace)
  .patch('/:id', requireAuth, c.patch)
  .delete('/:id', requireAuth, c.remove);
