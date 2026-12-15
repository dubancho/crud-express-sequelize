import { z } from 'zod';

/** Body accepted by POST /api/programs */
export const programInputSchema = z.object({
  number: z.string({ error: 'Number is required' }).trim().regex(/^\d{2}$/, 'Use two digits, e.g. "04"'),
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(2, 'Title must have at least 2 characters')
    .max(80, 'Title must have at most 80 characters'),
  iconUrl: z
    .url({ protocol: /^https?$/, error: 'Enter a valid http(s) image URL' })
    .max(500, 'URL must have at most 500 characters'),
  items: z
    .array(
      z
        .string()
        .trim()
        .min(2, 'Each item needs at least 2 characters')
        .max(120, 'Each item must have at most 120 characters'),
      { error: 'Items must be a list of texts' },
    )
    .min(1, 'Add at least one checklist item')
    .max(8, 'Use at most 8 checklist items'),
  linkUrl: z
    .url({ protocol: /^https?$/, error: 'Enter a valid http(s) URL' })
    .max(500, 'URL must have at most 500 characters')
    .nullable()
    .default(null),
});

/** Body accepted by PUT (full replace) */
export const programUpdateSchema = programInputSchema;

/** Body accepted by PATCH (partial update) */
export const programPatchSchema = programInputSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Send at least one field to update');

export const idParamSchema = z.object({ id: z.coerce.number().int().positive() });

export type ProgramInput = z.infer<typeof programInputSchema>;
export type ProgramPatch = z.infer<typeof programPatchSchema>;

/** Plain object returned by the repository (what the API serializes). */
export interface ProgramDTO {
  id: number;
  number: string;
  title: string;
  iconUrl: string;
  items: string[];
  linkUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}
