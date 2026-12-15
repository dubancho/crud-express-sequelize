import type { Request, Response } from 'express';
import { idParamSchema } from '../../utils/validation.js';
import {
  inquiryInputSchema,
  inquiryPatchSchema,
  inquiryQuerySchema,
  inquiryUpdateSchema,
} from './inquiry.schema.js';
import type { InquiryService } from './inquiry.service.js';

/** HTTP layer: validates the request, calls the service and shapes the response. */
export function createInquiryController(service: InquiryService) {
  return {
    async list(req: Request, res: Response) {
      res.json(await service.list(inquiryQuerySchema.parse(req.query)));
    },

    async get(req: Request, res: Response) {
      const { id } = idParamSchema.parse(req.params);
      res.json({ data: await service.get(id) });
    },

    async create(req: Request, res: Response) {
      const inquiry = await service.create(inquiryInputSchema.parse(req.body));
      // The public endpoint only gets back a confirmation, not the stored record
      res.status(201).location(`/api/inquiries/${inquiry.id}`).json({
        data: { id: inquiry.id, status: inquiry.status, createdAt: inquiry.createdAt },
        message: 'Thanks! Your inquiry has been received.',
      });
    },

    async replace(req: Request, res: Response) {
      const { id } = idParamSchema.parse(req.params);
      res.json({ data: await service.replace(id, inquiryUpdateSchema.parse(req.body)) });
    },

    async patch(req: Request, res: Response) {
      const { id } = idParamSchema.parse(req.params);
      res.json({ data: await service.patch(id, inquiryPatchSchema.parse(req.body)) });
    },

    async remove(req: Request, res: Response) {
      const { id } = idParamSchema.parse(req.params);
      await service.remove(id);
      res.status(204).end();
    },
  };
}

export type InquiryController = ReturnType<typeof createInquiryController>;
