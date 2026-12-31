import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { PdfToJpgOptions } from '@repo/shared';

import type { PdfInspectEngine, PdfToJpgEngine } from '@/shared/engines/engine.types';
import { createZipArchive } from '@/shared/utils/createZip';
import type { FromPdfOutputProvider, PdfToJpgRepository } from '../types/fromPdf.types';

export interface PdfToJpgRepositoryDeps {
  readonly pdfToJpg: PdfToJpgEngine;
  readonly pdfInspect: PdfInspectEngine;
}

function padPageNumber(page: number, total: number): string {
  const width = Math.max(2, String(total).length);
  return String(page).padStart(width, '0');
}

export function createPdfToJpgRepository(deps: PdfToJpgRepositoryDeps): PdfToJpgRepository {
  return {
    isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean> {
      return deps.pdfInspect.isEncrypted({ inputPath, signal });
    },

    getPageCount(inputPath: string, signal: AbortSignal): Promise<number> {
      return deps.pdfInspect.getPageCount({ inputPath, signal });
    },

    async convert(
      inputPath: string,
      dpi: PdfToJpgOptions['dpi'],
      format: PdfToJpgOptions['format'],
      outputPaths: FromPdfOutputProvider,
      signal: AbortSignal,
    ): Promise<{ readonly filePath: string; readonly count: number }> {
      const imagesDir = join(outputPaths.dir, 'pdf-pages');
      await mkdir(imagesDir, { recursive: true });
      const imageFiles = await deps.pdfToJpg.convert({
        inputPath,
        outputDir: imagesDir,
        dpi,
        format,
        signal,
      });

      if (imageFiles.length === 1 && imageFiles[0]) {
        return { filePath: imageFiles[0], count: 1 };
      }

      const zipPath = outputPaths.createFilePath('zip');
      const entries = imageFiles.map((filePath, index) => ({
        filePath,
        name: `page-${padPageNumber(index + 1, imageFiles.length)}.${format}`,
      }));
      await createZipArchive(entries, zipPath, signal);

      return { filePath: zipPath, count: imageFiles.length };
    },
  };
}
