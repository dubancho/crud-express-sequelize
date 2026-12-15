import { HttpError } from '../../utils/HttpError.js';
import type { CoffeeRepository } from './coffee.repository.js';
import { type CoffeeInput, PLAYGROUND_MAX_ROWS } from './coffee.schema.js';

/** Business rules for the public playground. The repository is injected. */
export function createCoffeeService(repository: CoffeeRepository, maxRows = PLAYGROUND_MAX_ROWS) {
  const notFound = (id: number) => HttpError.notFound(`Coffee ${id} not found`);

  return {
    list: () => repository.findAll(),

    async get(id: number) {
      const coffee = await repository.findById(id);
      if (!coffee) throw notFound(id);
      return coffee;
    },

    async create(input: CoffeeInput) {
      // Public endpoint: keep the demo table small
      if ((await repository.count()) >= maxRows) {
        throw HttpError.conflict('The playground is full. Reset it to start over.');
      }
      return repository.create(input);
    },

    async replace(id: number, input: CoffeeInput) {
      const updated = await repository.update(id, input);
      if (!updated) throw notFound(id);
      return updated;
    },

    async remove(id: number) {
      if (!(await repository.delete(id))) throw notFound(id);
    },

    reset: () => repository.reset(),
  };
}

export type CoffeeService = ReturnType<typeof createCoffeeService>;
