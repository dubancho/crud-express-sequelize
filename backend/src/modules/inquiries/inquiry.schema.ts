import { z } from 'zod';
import { paginationSchema } from '../../utils/pagination.js';

export const INQUIRY_STATUSES = ['new', 'reviewed', 'accepted', 'rejected'] as const;
export const DISCIPLINES = ['filmmaker', 'visual artist', 'storyteller', 'other'] as const;

/** Body accepted by the public POST /api/inquiries ("Join the lab" form) */
export const inquiryInputSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(2, 'Name must have at least 2 characters')
    .max(80, 'Name must have at most 80 characters'),
  email: z
    .email({ error: 'Enter a valid email address' })
    .trim()
    .toLowerCase()
    .max(160, 'Email must have at most 160 characters'),
  discipline: z.enum(DISCIPLINES, { error: `Discipline must be one of: ${DISCIPLINES.join(', ')}` }),
  message: z
    .string({ error: 'Message is required' })
    .trim()
    .min(10, 'Tell us a bit more (at least 10 characters)')
    .max(1000, 'Message must have at most 1000 characters'),
});

/** Body accepted by PUT (admin, full replace, status included) */
export const inquiryUpdateSchema = inquiryInputSchema.extend({ status: z.enum(INQUIRY_STATUSES) });

/** Body accepted by PATCH (admin, partial) */
export const inquiryPatchSchema = inquiryUpdateSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Send at least one field to update');

export const inquiryQuerySchema = paginationSchema.extend({
  status: z.enum(INQUIRY_STATUSES).optional(),
});

export type InquiryInput = z.infer<typeof inquiryInputSchema>;
export type InquiryUpdate = z.infer<typeof inquiryUpdateSchema>;
export type InquiryPatch = z.infer<typeof inquiryPatchSchema>;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

/** Plain object returned by the repository (what the API serializes). */
export interface InquiryDTO extends InquiryUpdate {
  id: number;
  createdAt: Date;
  updatedAt: Date;
}
