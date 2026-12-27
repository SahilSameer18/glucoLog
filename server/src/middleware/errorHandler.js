// Global error handler that returns every error as { message }.
import { ZodError } from 'zod';

export function errorHandler(err, req, res, next) {
  // Handle invalid JSON in the request body.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body.' });
  }

  // Handle Zod validation errors.
  if (err instanceof ZodError) {
    const firstMessage = err.issues[0]?.message || 'Invalid input.';
    return res.status(400).json({ message: firstMessage });
  }

  // Handle duplicate record errors from PostgreSQL (unique constraint).
  if (err.code === 'P2002') {
    return res.status(409).json({ message: 'This record already exists.' });
  }

  // Handle errors that already carry an HTTP status code.
  if (err.status) {
    return res.status(err.status).json({ message: err.message });
  }

  console.error(err);
  return res.status(500).json({ message: 'Something went wrong.' });
}
