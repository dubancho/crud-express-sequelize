import type { Request, Response } from 'express';
import { paginationSchema } from '../../utils/pagination.js';
import { idParamSchema } from '../../utils/validation.js';
import { programInputSchema, programPatchSchema } from './program.schema.js';
import type { ProgramService } from './program.service.js';

/** HTTP layer: validates the request, calls the service and shapes the response. */
export function createProgramController(service: ProgramService) {
  return {
    async list(req: Request, res: Response) {
      res.json(await service.list(paginationSchema.parse(req.query)));
    },

    async get(req: Request, res: Response) {
      const { id } = idParamSchema.parse(req.params);
      res.json({ data: await service.get(id) });
    },

    async create(req: Request, res: Response) {
      const program = await service.create(programInputSchema.parse(req.body));
      res.status(201).location(`/api/programs/${program.id}`).json({ data: program });
    },

    async replace(req: Request, res: Response) {
      const { id } = idParamSchema.parse(req.params);
      res.json({ data: await service.replace(id, programInputSchema.parse(req.body)) });
    },

    async patch(req: Request, res: Response) {
      const { id } = idParamSchema.parse(req.params);
      res.json({ data: await service.patch(id, programPatchSchema.parse(req.body)) });
    },

    async remove(req: Request, res: Response) {
      const { id } = idParamSchema.parse(req.params);
      await service.remove(id);
      res.status(204).end();
    },
  };
}

export type ProgramController = ReturnType<typeof createProgramController>;
