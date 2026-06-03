import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../lib/errors.js';

export function errorHandler(err: Error, _req: Request, res: Response, next: NextFunction) {
  console.error('[Error]', err.message);

  if (res.headersSent) return next(err);

  // Handle custom AppError instances
  if (err instanceof AppError) {
    res.status(err.status).json(err.toJSON());
    return;
  }

  // Handle generic errors
  const status = (err as any).status ?? 500;
  const code = (err as any).code ?? 'server_error';
  res.status(status).json({
    error: {
      message: err.message,
      type: err.name ?? code,
    },
  });
}
