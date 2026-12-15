import type { Coffee, CoffeeInput } from '../../lib/playgroundApi';

/** Extra mock coffees the dice pick from, so POST always has realistic data at hand. */
const MOCK_POOL: CoffeeInput[] = [
  { name: 'Salento Honey', origin: 'Quindío', roast: 'medium', price: 46000 },
  { name: 'Cauca Volcánico', origin: 'Cauca', roast: 'dark', price: 39000 },
  { name: 'Tolima Lavado', origin: 'Tolima', roast: 'light', price: 41000 },
  { name: 'Santander Sombra', origin: 'Santander', roast: 'medium', price: 36000 },
  { name: 'Risaralda Rojo', origin: 'Risaralda', roast: 'dark', price: 33000 },
  { name: 'Boyacá Pink Bourbon', origin: 'Boyacá', roast: 'light', price: 72000 },
];

/** A random mock coffee, different from the one currently in the form. */
export function randomMock(current?: string): CoffeeInput {
  const pool = MOCK_POOL.filter((c) => c.name !== current);
  return { ...pool[Math.floor(Math.random() * pool.length)] };
}

/** The editable fields of a stored coffee. */
export const toInput = ({ name, origin, roast, price }: Coffee): CoffeeInput => ({ name, origin, roast, price });
