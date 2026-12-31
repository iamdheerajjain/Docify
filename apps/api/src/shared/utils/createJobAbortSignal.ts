import { JOB_TIMEOUT_MS } from '@repo/shared';
import type { Request, Response } from 'express';

export interface JobAbortHandle {
  readonly signal: AbortSignal;
  dispose(): void;
}

export function createJobAbortSignal(
  req: Request,
  res: Response,
  timeoutMs: number = JOB_TIMEOUT_MS,
): JobAbortHandle {
  const controller = new AbortController();

  const onTimeout = (): void => {
    controller.abort(new Error('Job timed out'));
  };

  const onClientClose = (): void => {
    if (!res.writableEnded) {
      controller.abort(new Error('Client disconnected'));
    }
  };

  const timer = setTimeout(onTimeout, timeoutMs);
  req.once('aborted', onClientClose);
  res.once('close', onClientClose);

  return {
    signal: controller.signal,
    dispose(): void {
      clearTimeout(timer);
      req.removeListener('aborted', onClientClose);
      res.removeListener('close', onClientClose);
    },
  };
}
