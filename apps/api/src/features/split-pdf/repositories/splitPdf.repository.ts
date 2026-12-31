import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

import type { PdfInspectEngine, PdfSplitEngine } from '@/shared/engines/engine.types';
import { createZipArchive } from '@/shared/utils/createZip';
import type { SplitOutputProvider, SplitPdfRepository } from '../types/splitPdf.types';

export interface SplitPdfRepositoryDeps {
  readonly pdfSplit: PdfSplitEngine;
  readonly pdfInspect: PdfInspectEngine;
}

function padPageNumber(page: number, total: number): string {
  const width = Math.max(2, String(total).length);
  return String(page).padStart(width, '0');
}

export function createSplitPdfRepository(deps: SplitPdfRepositoryDeps): SplitPdfRepository {
  return {
    isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean> {
      return deps.pdfInspect.isEncrypted({ inputPath, signal });
    },

    getPageCount(inputPath: string, signal: AbortSignal): Promise<number> {
      return deps.pdfInspect.getPageCount({ inputPath, signal });
    },

    async extractRanges(
      inputPath: string,
      ranges: string,
      outputPaths: SplitOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfSplit.extractRanges({ inputPath, ranges, outputPath, signal });
      return outputPath;
    },

    async splitAll(
      inputPath: string,
      outputPaths: SplitOutputProvider,
      signal: AbortSignal,
    ): Promise<{ readonly filePath: string; readonly count: number }> {
      const splitDir = join(outputPaths.dir, 'split-pages');
      await mkdir(splitDir, { recursive: true });
      const pageFiles = await deps.pdfSplit.splitAll({ inputPath, outputDir: splitDir, signal });

      if (pageFiles.length === 1 && pageFiles[0]) {
        return { filePath: pageFiles[0], count: 1 };
      }

      const zipPath = outputPaths.createFilePath('zip');
      const entries = pageFiles.map((filePath, index) => ({
        filePath,
        name: `page-${padPageNumber(index + 1, pageFiles.length)}.pdf`,
      }));
      await createZipArchive(entries, zipPath, signal);

      return { filePath: zipPath, count: pageFiles.length };
    },
  };
}
