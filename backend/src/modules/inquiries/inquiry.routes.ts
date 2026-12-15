import { type RequestHandler, Router } from 'express';
import { formLimiter } from '../../middlewares/rateLimit.js';
import type { InquiryController } from './inquiry.controller.js';

/**
 * /api/inquiries
 *   POST   /       public (rate limited) – submit an inquiry
 *   GET    /       admin – list (?page, ?limit, ?status=new|reviewed|accepted|rejected)
 *   GET    /:id    admin – one inquiry
 *   PUT    /:id    admin – replace
 *   PATCH  /:id    admin – partial update (e.g. change status)
 *   DELETE /:id    admin – delete
 */
export function createInquiryRoutes(c: InquiryController, requireAuth: RequestHandler) {
  return Router()
    .post('/', formLimiter, c.create)
    .get('/', requireAuth, c.list)
    .get('/:id', requireAuth, c.get)
    .put('/:id', requireAuth, c.replace)
    .patch('/:id', requireAuth, c.patch)
    .delete('/:id', requireAuth, c.remove);
}
