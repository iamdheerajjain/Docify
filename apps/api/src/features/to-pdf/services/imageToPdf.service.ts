import { getToolDefinition } from '@repo/shared';

import { AppError } from '@/shared/errors/AppError';
import type { ImageToPdfInput, ImageToPdfRepository, ToPdfOutput } from '../types/toPdf.types';

export interface ImageToPdfService {
  convertImages(input: ImageToPdfInput): Promise<ToPdfOutput>;
}

export function createImageToPdfService(repository: ImageToPdfRepository): ImageToPdfService {
  const tool = getToolDefinition('jpg-to-pdf');

  return {
    async convertImages({ inputPaths, options, outputPaths, signal }): Promise<ToPdfOutput> {
      if (inputPaths.length < tool.minFiles) {
        throw new AppError('NO_FILE');
      }
      if (inputPaths.length > tool.maxFiles) {
        throw new AppError('TOO_MANY_FILES');
      }

      const filePath = await repository.convert(inputPaths, options, outputPaths, signal);
      return {
        filePath,
        fileName: 'images.pdf',
        contentType: 'application/pdf',
      };
    },
  };
}
