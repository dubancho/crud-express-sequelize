import type { CoffeeInput } from './coffee.schema.js';

/** Mock rows the playground starts with and returns to on reset (always ids 1 to 5). Prices in Colombian pesos. */
export const mockCoffees: (CoffeeInput & { id: number })[] = [
  { id: 1, name: 'Jardín Natural', origin: 'Antioquia', roast: 'medium', price: 42000 },
  { id: 2, name: 'Sierra Nevada', origin: 'Magdalena', roast: 'light', price: 38000 },
  { id: 3, name: 'Huila Geisha', origin: 'Huila', roast: 'light', price: 89000 },
  { id: 4, name: 'Tinto de la Mañana', origin: 'Caldas', roast: 'dark', price: 24000 },
  { id: 5, name: 'Nariño Altura', origin: 'Nariño', roast: 'medium', price: 51000 },
];
