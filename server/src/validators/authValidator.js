// Zod validation schemas for auth requests.
import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your name.'),
  email: z.string().trim().toLowerCase().pipe(z.email('Please enter a valid email.')),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Please enter a valid email.')),
  password: z.string().min(1, 'Please enter your password.'),
});
