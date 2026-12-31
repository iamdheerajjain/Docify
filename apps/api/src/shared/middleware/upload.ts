import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import { MAX_FILE_SIZE_BYTES, MAX_REQUEST_SIZE_BYTES } from '@repo/shared';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import multer, { MulterError } from 'multer';

import { AppError } from '../errors/AppError';

export interface UploadMiddlewareOptions {
  readonly minFiles: number;
  readonly maxFiles: number;
  readonly maxFileSizeBytes?: number;
}

function safeExtension(originalName: string): string {
  const ext = extname(originalName)
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '');
  return ext.length <= 10 ? ext : '';
}

export function createUploadMiddleware(options: UploadMiddlewareOptions): RequestHandler {
  const storage = multer.diskStorage({
    destination(req, _file, cb) {
      if (!req.workspace) {
        cb(new AppError('INTERNAL'), '');
        return;
      }
      cb(null, req.workspace.dir);
    },
    filename(_req, file, cb) {
      cb(null, `${randomUUID()}${safeExtension(file.originalname)}`);
    },
  });

  const uploader = multer({
    storage,
    limits: {
      fileSize: options.maxFileSizeBytes ?? MAX_FILE_SIZE_BYTES,
      files: options.maxFiles,
      fields: 5,
      fieldSize: 64 * 1024,
      parts: options.maxFiles + 5,
    },
  }).array('files', options.maxFiles);

  return (req: Request, res: Response, next: NextFunction): void => {
    uploader(req, res, (error: unknown) => {
      if (error instanceof MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          next(new AppError('FILE_TOO_LARGE'));
          return;
        }
        if (error.code === 'LIMIT_FILE_COUNT') {
          next(new AppError('TOO_MANY_FILES'));
          return;
        }
        next(new AppError('INVALID_OPTIONS', { cause: error }));
        return;
      }
      if (error) {
        next(error);
        return;
      }

      const files = Array.isArray(req.files) ? req.files : [];
      if (files.length < options.minFiles) {
        next(new AppError('NO_FILE'));
        return;
      }

      const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
      if (totalBytes > MAX_REQUEST_SIZE_BYTES) {
        next(new AppError('FILE_TOO_LARGE'));
        return;
      }

      next();
    });
  };
}
