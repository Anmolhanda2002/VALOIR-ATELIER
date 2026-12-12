import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import multer from 'multer';
import { config } from '../config';

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const notFound = (req: Request, res: Response) => {
  res.status(404).json({ success: false, error: `Not found: ${req.method} ${req.path}` });
};

export const errorHandler = (err: any, req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    const first = err.issues[0];
    const field = first?.path.join('.');
    return res.status(400).json({
      success: false,
      error: field ? `${field}: ${first.message}` : first?.message || 'Invalid request',
      issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'That file is too large (max 10 MB).' : err.message;
    return res.status(400).json({ success: false, error: msg });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, error: 'Malformed JSON body.' });
  }

  const status = Number(err?.status || err?.statusCode) || 500;
  if (status >= 500) console.error(`[error] ${req.method} ${req.path}`, err);
  res.status(status).json({
    success: false,
    // Never leak internal details from unexpected errors in production.
    error: status >= 500 && config.isProduction ? 'Something went wrong on our side. Please try again.' : err?.message || 'Server error',
  });
};
