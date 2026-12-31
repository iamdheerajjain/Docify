import { ERROR_DEFINITIONS, type ApiErrorBody } from '@repo/shared';
import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express';

import { isAppError } from '../errors/AppError';
import type { AppLogger } from '../logger/logger';

export function createErrorHandler(logger: AppLogger): ErrorRequestHandler {
  return (err: unknown, req: Request, res: Response, next: NextFunction): void => {
    void next;
    const requestId = req.requestId ?? 'unknown';

    if (req.workspace) {
      void req.workspace.cleanup();
    }

    if (res.headersSent) {
      return;
    }

    if (isAppError(err)) {
      logger.warn({ err, requestId, code: err.code }, 'request failed with app error');
      const body: ApiErrorBody = {
        error: {
          code: err.code,
          message: err.message,
          requestId,
        },
      };
      res.status(err.status).json(body);
      return;
    }

    logger.error({ err, requestId }, 'unhandled request error');
    const internal = ERROR_DEFINITIONS.INTERNAL;
    const body: ApiErrorBody = {
      error: {
        code: 'INTERNAL',
        message: internal.message,
        requestId,
      },
    };
    res.status(internal.status).json(body);
  };
}
