import { createCoffeeController } from './coffee.controller.js';
import { type CoffeeRepository, sequelizeCoffeeRepository } from './coffee.repository.js';
import { createCoffeeRoutes } from './coffee.routes.js';
import { createCoffeeService } from './coffee.service.js';

interface PlaygroundModuleDeps {
  repository?: CoffeeRepository;
}

/** Wires the playground module: repository → service → controller → router. */
export function createPlaygroundModule({ repository = sequelizeCoffeeRepository }: PlaygroundModuleDeps = {}) {
  const service = createCoffeeService(repository);
  return { router: createCoffeeRoutes(createCoffeeController(service)), service };
}
