import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const SAFE_REQUEST_ID_PATTERN = /^[a-zA-Z0-9._-]{1,128}$/;

export function requestId(req: Request, res: Response, next: NextFunction): void {
  const headerValue = req.header('x-request-id');
  const id = headerValue && SAFE_REQUEST_ID_PATTERN.test(headerValue) ? headerValue : randomUUID();

  req.requestId = id;
  res.setHeader('X-Request-Id', id);
  next();
}
