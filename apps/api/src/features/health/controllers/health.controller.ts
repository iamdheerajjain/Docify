import type { HealthResponse } from '@repo/shared';
import type { Request, Response } from 'express';

export function getHealth(_req: Request, res: Response): void {
  const body: HealthResponse = { status: 'ok' };
  res.status(200).json(body);
}
