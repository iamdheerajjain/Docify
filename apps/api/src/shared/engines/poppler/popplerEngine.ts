import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { AppError } from '@/shared/errors/AppError';
import { runBinary } from '@/shared/utils/runBinary';
import type { PdfToJpgEngine } from '../engine.types';

function parseTrailingPageNumber(fileName: string): number {
  const match = /-(\d+)\.jpg$/i.exec(fileName);
  return match?.[1] ? Number.parseInt(match[1], 10) : 0;
}

export function createPopplerPdfToJpgEngine(): PdfToJpgEngine {
  return {
    async convert({ inputPath, outputDir, dpi, signal }): Promise<readonly string[]> {
      const prefix = join(outputDir, 'page');
      await runBinary('pdftoppm', ['-jpeg', '-r', String(dpi), inputPath, prefix], {
        signal,
      });

      const entries = await readdir(outputDir);
      const imageFiles = entries
        .filter((name) => /^page-\d+\.jpg$/i.test(name))
        .sort((a, b) => parseTrailingPageNumber(a) - parseTrailingPageNumber(b))
        .map((name) => join(outputDir, name));

      if (imageFiles.length === 0) {
        throw new AppError('CONVERSION_FAILED');
      }

      return imageFiles;
    },
  };
}
