import type { Request, Response } from 'express';
import { idParamSchema } from '../programs/program.schema.js';
import { coffeeInputSchema } from './coffee.schema.js';
import { coffeeService } from './coffee.service.js';

export const coffeeController = {
  async list(_req: Request, res: Response) {
    const data = await coffeeService.list();
    res.json({ data, meta: { total: data.length } });
  },

  async get(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    res.json({ data: await coffeeService.get(id) });
  },

  async create(req: Request, res: Response) {
    const coffee = await coffeeService.create(coffeeInputSchema.parse(req.body));
    res.status(201).location(`/api/playground/coffees/${coffee.id}`).json({ data: coffee });
  },

  async replace(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    res.json({ data: await coffeeService.replace(id, coffeeInputSchema.parse(req.body)) });
  },

  async remove(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    await coffeeService.remove(id);
    res.status(204).end();
  },

  async reset(_req: Request, res: Response) {
    const data = await coffeeService.reset();
    res.json({ data, meta: { total: data.length } });
  },
};
