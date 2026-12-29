// Zod validation schemas for reading requests.
import { z } from 'zod';

const SLOTS = ['FASTING', 'AFTER_BREAKFAST', 'AFTER_LUNCH', 'AFTER_DINNER'];

// Treat empty strings, null, and undefined as a missing glucose value.
const valueSchema = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? undefined : val),
  z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? 'Please enter a glucose value.'
          : 'Value must be between 40 and 600 mg/dl.',
    })
    .int('Value must be between 40 and 600 mg/dl.')
    .min(40, 'Value must be between 40 and 600 mg/dl.')
    .max(600, 'Value must be between 40 and 600 mg/dl.')
);

export const readingSchema = z.object({
  date: z.iso.date('Please enter a valid date (YYYY-MM-DD).'),
  slot: z.enum(SLOTS, { error: 'Please select a valid time slot.' }),
  value: valueSchema,
});

export const readingQuerySchema = z.object({
  date: z.iso.date('Please enter a valid date (YYYY-MM-DD).').optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const readingIdSchema = z.coerce
  .number({ error: 'Invalid reading id.' })
  .int('Invalid reading id.')
  .positive('Invalid reading id.');
