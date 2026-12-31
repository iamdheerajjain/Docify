import type { ImageToPdfOptions } from '@repo/shared';

import type { ImageToPdfEngine } from '@/shared/engines/engine.types';
import type { ImageToPdfRepository, ToPdfOutputProvider } from '../types/toPdf.types';

export interface ImageToPdfRepositoryDeps {
  readonly imageToPdf: ImageToPdfEngine;
}

export function createImageToPdfRepository(deps: ImageToPdfRepositoryDeps): ImageToPdfRepository {
  return {
    async convert(
      inputPaths: readonly string[],
      options: ImageToPdfOptions,
      outputPaths: ToPdfOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.imageToPdf.convert({ inputPaths, outputPath, options, signal });
      return outputPath;
    },
  };
}
