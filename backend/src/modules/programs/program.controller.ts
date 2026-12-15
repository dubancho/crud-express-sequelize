import type { Request, Response } from 'express';
import { paginationSchema } from '../../utils/pagination.js';
import { idParamSchema, programInputSchema, programPatchSchema } from './program.schema.js';
import { programService } from './program.service.js';

/** HTTP layer: parses the request, calls the service, shapes the response. */
export const programController = {
  async list(req: Request, res: Response) {
    res.json(await programService.list(paginationSchema.parse(req.query)));
  },

  async get(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    res.json({ data: await programService.get(id) });
  },

  async create(req: Request, res: Response) {
    const program = await programService.create(programInputSchema.parse(req.body));
    res.status(201).location(`/api/programs/${program.id}`).json({ data: program });
  },

  async replace(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    res.json({ data: await programService.replace(id, programInputSchema.parse(req.body)) });
  },

  async patch(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    res.json({ data: await programService.patch(id, programPatchSchema.parse(req.body)) });
  },

  async remove(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    await programService.remove(id);
    res.status(204).end();
  },
};
