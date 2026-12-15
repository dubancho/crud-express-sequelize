import type { Request, Response } from 'express';
import { idParamSchema } from '../../utils/validation.js';
import { coffeeInputSchema } from './coffee.schema.js';
import type { CoffeeService } from './coffee.service.js';

/** HTTP layer: validates the request, calls the service and shapes the response. */
export function createCoffeeController(service: CoffeeService) {
  return {
    async list(_req: Request, res: Response) {
      const data = await service.list();
      res.json({ data, meta: { total: data.length } });
    },

    async get(req: Request, res: Response) {
      const { id } = idParamSchema.parse(req.params);
      res.json({ data: await service.get(id) });
    },

    async create(req: Request, res: Response) {
      const coffee = await service.create(coffeeInputSchema.parse(req.body));
      res.status(201).location(`/api/playground/coffees/${coffee.id}`).json({ data: coffee });
    },

    async replace(req: Request, res: Response) {
      const { id } = idParamSchema.parse(req.params);
      res.json({ data: await service.replace(id, coffeeInputSchema.parse(req.body)) });
    },

    async remove(req: Request, res: Response) {
      const { id } = idParamSchema.parse(req.params);
      await service.remove(id);
      res.status(204).end();
    },

    async reset(_req: Request, res: Response) {
      const data = await service.reset();
      res.json({ data, meta: { total: data.length } });
    },
  };
}

export type CoffeeController = ReturnType<typeof createCoffeeController>;
