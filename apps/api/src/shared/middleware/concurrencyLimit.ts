import { MAX_ACTIVE_JOBS, MAX_WAITING_JOBS } from '@repo/shared';
import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { AppError } from '../errors/AppError';

export interface ConcurrencyLimitOptions {
  readonly maxActive?: number;
  readonly maxWaiting?: number;
}

export function createConcurrencyLimiter(options?: ConcurrencyLimitOptions): RequestHandler {
  const maxActive = options?.maxActive ?? MAX_ACTIVE_JOBS;
  const maxWaiting = options?.maxWaiting ?? MAX_WAITING_JOBS;

  let active = 0;
  const queue: Array<() => void> = [];

  return (req: Request, res: Response, next: NextFunction): void => {
    let released = false;

    const release = (): void => {
      if (released) {
        return;
      }
      released = true;
      res.off('finish', release);
      res.off('close', release);
      req.off('aborted', release);
      active = Math.max(0, active - 1);
      const nextJob = queue.shift();
      if (nextJob) {
        nextJob();
      }
    };

    const start = (): void => {
      if (req.destroyed || res.destroyed || res.writableEnded) {
        const nextJob = queue.shift();
        if (nextJob) {
          nextJob();
        }
        return;
      }
      active += 1;
      res.once('finish', release);
      res.once('close', release);
      req.once('aborted', release);
      next();
    };

    if (active < maxActive) {
      start();
      return;
    }

    if (queue.length >= maxWaiting) {
      next(new AppError('SERVER_BUSY'));
      return;
    }

    const cancelQueued = (): void => {
      const idx = queue.indexOf(queuedStart);
      if (idx !== -1) {
        queue.splice(idx, 1);
      }
    };

    const queuedStart = (): void => {
      res.off('close', cancelQueued);
      req.off('aborted', cancelQueued);
      start();
    };

    res.once('close', cancelQueued);
    req.once('aborted', cancelQueued);
    queue.push(queuedStart);
  };
}
