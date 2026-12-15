import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import { formLimiter } from '../../middlewares/rateLimit.js';
import { inquiryController as c } from './inquiry.controller.js';

/**
 * /api/inquiries
 *   POST   /       public (rate limited) – "Join the lab" form
 *   GET    /       admin – list (?page, ?limit, ?status=new|reviewed|accepted|rejected)
 *   GET    /:id    admin – one inquiry
 *   PUT    /:id    admin – replace
 *   PATCH  /:id    admin – partial update (e.g. change status)
 *   DELETE /:id    admin – delete
 */
export const inquiryRoutes = Router()
  .post('/', formLimiter, c.create)
  .get('/', requireAuth, c.list)
  .get('/:id', requireAuth, c.get)
  .put('/:id', requireAuth, c.replace)
  .patch('/:id', requireAuth, c.patch)
  .delete('/:id', requireAuth, c.remove);
