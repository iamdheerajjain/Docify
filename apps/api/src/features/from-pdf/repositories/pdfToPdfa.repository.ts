import type { PdfInspectEngine, PdfToPdfaEngine } from '@/shared/engines/engine.types';
import type { FromPdfOutputProvider, PdfToPdfaRepository } from '../types/fromPdf.types';

export interface PdfToPdfaRepositoryDeps {
  readonly pdfToPdfa: PdfToPdfaEngine;
  readonly pdfInspect: PdfInspectEngine;
}

export function createPdfToPdfaRepository(deps: PdfToPdfaRepositoryDeps): PdfToPdfaRepository {
  return {
    isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean> {
      return deps.pdfInspect.isEncrypted({ inputPath, signal });
    },

    async convert(
      inputPath: string,
      outputPaths: FromPdfOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfToPdfa.convert({ inputPath, outputPath, signal });
      return outputPath;
    },
  };
}
