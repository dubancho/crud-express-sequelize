import { z } from 'zod';

export const ROASTS = ['light', 'medium', 'dark'] as const;
export type Roast = (typeof ROASTS)[number];

/** Most rows the public playground keeps before asking for a reset. */
export const PLAYGROUND_MAX_ROWS = 30;

/** Body accepted by POST and PUT /api/playground/coffees (PUT replaces every field). */
export const coffeeInputSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(2, 'Name must have at least 2 characters')
    .max(60, 'Name must have at most 60 characters'),
  origin: z
    .string({ error: 'Origin is required' })
    .trim()
    .min(2, 'Origin must have at least 2 characters')
    .max(60, 'Origin must have at most 60 characters'),
  roast: z.enum(ROASTS, { error: `Roast must be one of: ${ROASTS.join(', ')}` }),
  price: z.coerce
    .number({ error: 'Price must be a number' })
    .int('Price must be a whole number')
    .min(1000, 'Price must be at least 1000')
    .max(1_000_000, 'Price must be at most 1000000'),
});

export type CoffeeInput = z.infer<typeof coffeeInputSchema>;

export interface CoffeeDTO extends CoffeeInput {
  id: number;
  createdAt: Date;
  updatedAt: Date;
}
