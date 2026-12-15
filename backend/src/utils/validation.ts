import { z } from 'zod';

/** `:id` route parameter shared by every resource: a positive integer. */
export const idParamSchema = z.object({ id: z.coerce.number().int().positive() });
