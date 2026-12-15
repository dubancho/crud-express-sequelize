import type { Request, Response } from 'express';
import { idParamSchema } from '../programs/program.schema.js';
import {
  inquiryInputSchema,
  inquiryPatchSchema,
  inquiryQuerySchema,
  inquiryUpdateSchema,
} from './inquiry.schema.js';
import { inquiryService } from './inquiry.service.js';

export const inquiryController = {
  async list(req: Request, res: Response) {
    res.json(await inquiryService.list(inquiryQuerySchema.parse(req.query)));
  },

  async get(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    res.json({ data: await inquiryService.get(id) });
  },

  async create(req: Request, res: Response) {
    const inquiry = await inquiryService.create(inquiryInputSchema.parse(req.body));
    // The public form only gets back a confirmation, not the stored record
    res.status(201).location(`/api/inquiries/${inquiry.id}`).json({
      data: { id: inquiry.id, status: inquiry.status, createdAt: inquiry.createdAt },
      message: 'Thanks! Your inquiry has been received.',
    });
  },

  async replace(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    res.json({ data: await inquiryService.replace(id, inquiryUpdateSchema.parse(req.body)) });
  },

  async patch(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    res.json({ data: await inquiryService.patch(id, inquiryPatchSchema.parse(req.body)) });
  },

  async remove(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    await inquiryService.remove(id);
    res.status(204).end();
  },
};
