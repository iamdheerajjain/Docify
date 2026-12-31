import { getToolDefinition, MAX_SPLIT_MERGE_OUTPUT_PAGES } from '@repo/shared';

import { AppError } from '@/shared/errors/AppError';
import type { MergePdfInput, MergePdfOutput, MergePdfRepository } from '../types/mergePdf.types';

export interface MergePdfService {
  mergePdfs(input: MergePdfInput): Promise<MergePdfOutput>;
}

export function createMergePdfService(repository: MergePdfRepository): MergePdfService {
  const tool = getToolDefinition('merge-pdf');

  return {
    async mergePdfs({ inputPaths, outputPaths, signal }): Promise<MergePdfOutput> {
      if (inputPaths.length < tool.minFiles) {
        throw new AppError('NO_FILE');
      }
      if (inputPaths.length > tool.maxFiles) {
        throw new AppError('TOO_MANY_FILES');
      }

      let totalPages = 0;
      for (const inputPath of inputPaths) {
        const encrypted = await repository.isEncrypted(inputPath, signal);
        if (encrypted) {
          throw new AppError('PASSWORD_PROTECTED');
        }

        const pageCount = await repository.getPageCount(inputPath, signal);
        totalPages += pageCount;
        if (totalPages > MAX_SPLIT_MERGE_OUTPUT_PAGES) {
          throw new AppError('TOO_MANY_PAGES');
        }
      }

      const filePath = await repository.merge(inputPaths, outputPaths, signal);
      return {
        filePath,
        fileName: 'merged.pdf',
        contentType: 'application/pdf',
      };
    },
  };
}
