import type { PdfExportOptions } from '@repo/shared';

import type { PdfExportEngine, PdfInspectEngine } from '@/shared/engines/engine.types';
import type {
  FromPdfOutputProvider,
  PdfExportRepository,
  PdfExportTarget,
} from '../types/fromPdf.types';

export interface PdfExportRepositoryDeps {
  readonly pdfExport: PdfExportEngine;
  readonly pdfInspect: PdfInspectEngine;
}

export function createPdfExportRepository(deps: PdfExportRepositoryDeps): PdfExportRepository {
  return {
    isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean> {
      return deps.pdfInspect.isEncrypted({ inputPath, signal });
    },

    getPageCount(inputPath: string, signal: AbortSignal): Promise<number> {
      return deps.pdfInspect.getPageCount({ inputPath, signal });
    },

    async exportPdf(
      inputPath: string,
      target: PdfExportTarget,
      ocrLocale: PdfExportOptions['ocrLocale'],
      outputPaths: FromPdfOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath(target);
      await deps.pdfExport.exportPdf({ inputPath, outputPath, target, ocrLocale, signal });
      return outputPath;
    },
  };
}
