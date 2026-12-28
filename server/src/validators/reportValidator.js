// Zod validation schemas for report requests.
import { z } from 'zod';

export const reportTypeSchema = z.enum(['daily', 'mtd', 'monthly'], {
  error: 'Report type must be daily, mtd, or monthly.',
});

export const reportQuerySchema = z.object({
  date: z.iso.date('Please enter a valid date (YYYY-MM-DD).'),
});
