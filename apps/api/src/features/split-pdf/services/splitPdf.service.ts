import { MAX_SPLIT_MERGE_OUTPUT_PAGES } from '@repo/shared';

import { AppError } from '@/shared/errors/AppError';
import type { SplitPdfInput, SplitPdfOutput, SplitPdfRepository } from '../types/splitPdf.types';
import { parsePageRanges } from '../utils/parsePageRanges';

export interface SplitPdfService {
  splitPdf(input: SplitPdfInput): Promise<SplitPdfOutput>;
}

export function createSplitPdfService(repository: SplitPdfRepository): SplitPdfService {
  return {
    async splitPdf({ inputPath, options, outputPaths, signal }): Promise<SplitPdfOutput> {
      const encrypted = await repository.isEncrypted(inputPath, signal);
      if (encrypted) {
        throw new AppError('PASSWORD_PROTECTED');
      }

      const pageCount = await repository.getPageCount(inputPath, signal);

      if (options.mode === 'ranges') {
        const parsed = parsePageRanges(options.ranges, pageCount);
        if (parsed.totalPages > MAX_SPLIT_MERGE_OUTPUT_PAGES) {
          throw new AppError('TOO_MANY_PAGES');
        }

        const filePath = await repository.extractRanges(
          inputPath,
          parsed.normalized,
          outputPaths,
          signal,
        );
        return {
          filePath,
          fileName: 'split.pdf',
          contentType: 'application/pdf',
        };
      }

      if (pageCount > MAX_SPLIT_MERGE_OUTPUT_PAGES) {
        throw new AppError('TOO_MANY_PAGES');
      }

      const result = await repository.splitAll(inputPath, outputPaths, signal);
      if (result.count === 1) {
        return {
          filePath: result.filePath,
          fileName: 'page-1.pdf',
          contentType: 'application/pdf',
        };
      }

      return {
        filePath: result.filePath,
        fileName: 'split-pages.zip',
        contentType: 'application/zip',
      };
    },
  };
}
