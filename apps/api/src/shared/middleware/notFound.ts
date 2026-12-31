import type { ApiErrorBody } from '@repo/shared';
import type { Request, Response } from 'express';

export function notFound(req: Request, res: Response): void {
  const body: ApiErrorBody = {
    error: {
      code: 'INTERNAL',
      message: 'Route not found.',
      requestId: req.requestId ?? 'unknown',
    },
  };
  res.status(404).json(body);
}
