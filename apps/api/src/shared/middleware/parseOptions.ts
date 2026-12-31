import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodType } from 'zod';

import { AppError } from '../errors/AppError';

export function createParseOptionsMiddleware<T>(schema: ZodType<T>): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const body = req.body as Record<string, unknown> | undefined;
    const rawOptions = body?.['options'];

    let parsedJson: unknown = {};
    if (rawOptions !== undefined && rawOptions !== '') {
      if (typeof rawOptions !== 'string') {
        next(new AppError('INVALID_OPTIONS'));
        return;
      }
      try {
        parsedJson = JSON.parse(rawOptions);
      } catch {
        next(new AppError('INVALID_OPTIONS'));
        return;
      }
    }

    const result = schema.safeParse(parsedJson);
    if (!result.success) {
      next(new AppError('INVALID_OPTIONS'));
      return;
    }

    req.validatedOptions = result.data;
    next();
  };
}
