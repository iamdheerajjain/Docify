import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { fileTypeFromFile } from 'file-type';

import { AppError } from '../errors/AppError';

const LEGACY_OFFICE_EXTENSIONS = new Set(['doc', 'xls', 'ppt']);

function getNormalizedExtension(fileName: string): string {
  const ext = extname(fileName).toLowerCase();
  return ext.startsWith('.') ? ext.slice(1) : ext;
}

function normalizeExpectedExtension(ext: string): string {
  if (ext === 'jpeg') return 'jpg';
  if (ext === 'tiff') return 'tif';
  return ext;
}

async function isValidUtf8Html(filePath: string): Promise<boolean> {
  const content = await readFile(filePath);
  if (content.length === 0 || content.includes(0)) {
    return false;
  }
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    decoder.decode(content);
    return true;
  } catch {
    return false;
  }
}

export function createValidateFileTypeMiddleware(
  acceptedExtensions: readonly string[],
): RequestHandler {
  const allowed = new Set(acceptedExtensions.map((ext) => ext.toLowerCase()));

  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const files = Array.isArray(req.files) ? req.files : [];
      if (files.length === 0) {
        next(new AppError('NO_FILE'));
        return;
      }

      for (const file of files) {
        const claimedExt = getNormalizedExtension(file.originalname);
        if (!allowed.has(claimedExt)) {
          next(new AppError('UNSUPPORTED_TYPE'));
          return;
        }

        if (
          claimedExt === 'html' ||
          claimedExt === 'txt' ||
          claimedExt === 'md' ||
          claimedExt === 'markdown'
        ) {
          const valid = await isValidUtf8Html(file.path);
          if (!valid) {
            next(new AppError('UNSUPPORTED_TYPE'));
            return;
          }
          continue;
        }

        if (claimedExt === 'svg') {
          const raw = await readFile(file.path, 'utf8');
          if (!raw.toLowerCase().includes('<svg') || raw.includes('\0')) {
            next(new AppError('UNSUPPORTED_TYPE'));
            return;
          }
          continue;
        }

        const detected = await fileTypeFromFile(file.path);
        if (!detected) {
          next(new AppError('UNSUPPORTED_TYPE'));
          return;
        }

        const expectedExt = normalizeExpectedExtension(claimedExt);
        if (LEGACY_OFFICE_EXTENSIONS.has(claimedExt) && detected.ext === 'cfb') {
          continue;
        }

        if (detected.ext !== expectedExt) {
          next(new AppError('UNSUPPORTED_TYPE'));
          return;
        }
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
