import { MAX_HTML_ZIP_UNPACKED_BYTES } from '@repo/shared';
import yauzl from 'yauzl';

import { AppError } from '@/shared/errors/AppError';

function isUnsafeEntryName(fileName: string): boolean {
  const normalized = fileName.replaceAll('\\', '/');
  if (normalized.startsWith('/') || /^[a-zA-Z]:/.test(normalized)) {
    return true;
  }
  return normalized.split('/').some((segment) => segment === '..');
}

export function validateHtmlZip(zipPath: string): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    yauzl.open(zipPath, { lazyEntries: true }, (openErr, zipfile) => {
      if (openErr || !zipfile) {
        reject(new AppError('CORRUPT_FILE', { cause: openErr }));
        return;
      }

      let totalUnpackedBytes = 0;
      let hasRootIndexHtml = false;
      let settled = false;

      const fail = (error: AppError): void => {
        if (settled) {
          return;
        }
        settled = true;
        zipfile.close();
        reject(error);
      };

      zipfile.on('error', (error: Error) => {
        fail(new AppError('CORRUPT_FILE', { cause: error }));
      });

      zipfile.on('entry', (entry: yauzl.Entry) => {
        if (settled) {
          return;
        }

        const entryName = entry.fileName.replaceAll('\\', '/');
        if (isUnsafeEntryName(entryName)) {
          fail(new AppError('UNSUPPORTED_TYPE'));
          return;
        }

        if (entryName === 'index.html') {
          hasRootIndexHtml = true;
        }

        totalUnpackedBytes += entry.uncompressedSize;
        if (totalUnpackedBytes > MAX_HTML_ZIP_UNPACKED_BYTES) {
          fail(new AppError('FILE_TOO_LARGE'));
          return;
        }

        zipfile.readEntry();
      });

      zipfile.on('end', () => {
        if (settled) {
          return;
        }
        settled = true;
        if (!hasRootIndexHtml) {
          reject(new AppError('INVALID_OPTIONS'));
          return;
        }
        resolve();
      });

      zipfile.readEntry();
    });
  });
}
