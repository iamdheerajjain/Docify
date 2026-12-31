import type { PdfInspectEngine, PdfMergeEngine } from '@/shared/engines/engine.types';
import type { MergePdfRepository, OutputPathProvider } from '../types/mergePdf.types';

export interface MergePdfRepositoryDeps {
  readonly pdfMerge: PdfMergeEngine;
  readonly pdfInspect: PdfInspectEngine;
}

export function createMergePdfRepository(deps: MergePdfRepositoryDeps): MergePdfRepository {
  return {
    isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean> {
      return deps.pdfInspect.isEncrypted({ inputPath, signal });
    },

    getPageCount(inputPath: string, signal: AbortSignal): Promise<number> {
      return deps.pdfInspect.getPageCount({ inputPath, signal });
    },

    async merge(
      inputPaths: readonly string[],
      outputPaths: OutputPathProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfMerge.merge({ inputPaths, outputPath, signal });
      return outputPath;
    },
  };
}
