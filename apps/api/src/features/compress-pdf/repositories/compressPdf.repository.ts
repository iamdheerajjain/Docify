import type { CompressPdfOptions } from '@repo/shared';

import type {
  PdfCompressEngine,
  PdfInspectEngine,
  PdfLocalCompressEngine,
} from '@/shared/engines/engine.types';
import type { CompressOutputProvider, CompressPdfRepository } from '../types/compressPdf.types';

export interface CompressPdfRepositoryDeps {
  readonly pdfCompress: PdfCompressEngine;
  readonly pdfLocalCompress: PdfLocalCompressEngine;
  readonly pdfInspect: PdfInspectEngine;
}

export function createCompressPdfRepository(
  deps: CompressPdfRepositoryDeps,
): CompressPdfRepository {
  return {
    isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean> {
      return deps.pdfInspect.isEncrypted({ inputPath, signal });
    },

    getPageCount(inputPath: string, signal: AbortSignal): Promise<number> {
      return deps.pdfInspect.getPageCount({ inputPath, signal });
    },

    async compress(
      inputPath: string,
      level: CompressPdfOptions['level'],
      engine: CompressPdfOptions['engine'],
      outputPaths: CompressOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      if (engine === 'adobe') {
        await deps.pdfCompress.compress({ inputPath, outputPath, level, signal });
      } else {
        await deps.pdfLocalCompress.compress({ inputPath, outputPath, level, signal });
      }
      return outputPath;
    },
  };
}
