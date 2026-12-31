import { extname } from 'node:path';
import { MAX_ADOBE_INPUT_PAGES } from '@repo/shared';

import { AppError } from '@/shared/errors/AppError';
import type {
  CompressPdfInput,
  CompressPdfOutput,
  CompressPdfRepository,
} from '../types/compressPdf.types';

export interface CompressPdfService {
  compressPdf(input: CompressPdfInput): Promise<CompressPdfOutput>;
}

function toCompressedFileName(originalFileName: string): string {
  const ext = extname(originalFileName);
  const base = ext ? originalFileName.slice(0, -ext.length) : originalFileName;
  const cleaned = base.trim();
  return cleaned ? `${cleaned}-compressed.pdf` : 'compressed.pdf';
}

export function createCompressPdfService(repository: CompressPdfRepository): CompressPdfService {
  return {
    async compressPdf({
      inputPath,
      originalFileName,
      options,
      outputPaths,
      signal,
    }): Promise<CompressPdfOutput> {
      const encrypted = await repository.isEncrypted(inputPath, signal);
      if (encrypted) {
        throw new AppError('PASSWORD_PROTECTED');
      }

      const engine = options.engine ?? 'local';
      if (engine === 'adobe') {
        const pageCount = await repository.getPageCount(inputPath, signal);
        if (pageCount > MAX_ADOBE_INPUT_PAGES) {
          throw new AppError('TOO_MANY_PAGES');
        }
      }

      const filePath = await repository.compress(
        inputPath,
        options.level,
        engine,
        outputPaths,
        signal,
      );
      return {
        filePath,
        fileName: toCompressedFileName(originalFileName),
        contentType: 'application/pdf',
      };
    },
  };
}
