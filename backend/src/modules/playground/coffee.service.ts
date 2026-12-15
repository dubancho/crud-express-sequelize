import { HttpError } from '../../utils/HttpError.js';
import { coffeeRepository } from './coffee.repository.js';
import { PLAYGROUND_MAX_ROWS, type CoffeeInput } from './coffee.schema.js';

export const coffeeService = {
  list() {
    return coffeeRepository.findAll();
  },

  async get(id: number) {
    const coffee = await coffeeRepository.findById(id);
    if (!coffee) throw HttpError.notFound(`Coffee ${id} not found`);
    return coffee;
  },

  async create(input: CoffeeInput) {
    // Public endpoint: keep the demo table small
    if ((await coffeeRepository.count()) >= PLAYGROUND_MAX_ROWS) {
      throw HttpError.conflict('The playground is full. Reset it to start over.');
    }
    return coffeeRepository.create(input);
  },

  async replace(id: number, input: CoffeeInput) {
    const updated = await coffeeRepository.update(id, input);
    if (!updated) throw HttpError.notFound(`Coffee ${id} not found`);
    return updated;
  },

  async remove(id: number) {
    if (!(await coffeeRepository.delete(id))) throw HttpError.notFound(`Coffee ${id} not found`);
  },

  reset() {
    return coffeeRepository.reset();
  },
};
