import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { AppError } from '@/shared/errors/AppError';
import { runBinary } from '@/shared/utils/runBinary';
import type { PdfInspectEngine, PdfMergeEngine, PdfSplitEngine } from '../engine.types';

const QPDF_OK_AND_WARNING_CODES = [0, 3] as const;
const QPDF_ENCRYPTION_CHECK_CODES = [0, 2] as const;

function parseTrailingPageNumber(fileName: string): number {
  const match = /(\d+)\.pdf$/i.exec(fileName);
  return match?.[1] ? Number.parseInt(match[1], 10) : 0;
}

export function createQpdfMergeEngine(): PdfMergeEngine {
  return {
    async merge({ inputPaths, outputPath, signal }): Promise<void> {
      const args = ['--empty', '--pages', ...inputPaths, '--', outputPath];
      await runBinary('qpdf', args, {
        signal,
        allowedExitCodes: QPDF_OK_AND_WARNING_CODES,
      });
    },
  };
}

export function createQpdfSplitEngine(): PdfSplitEngine {
  return {
    async extractRanges({ inputPath, ranges, outputPath, signal }): Promise<void> {
      const args = [inputPath, '--pages', '.', ranges, '--', outputPath];
      await runBinary('qpdf', args, {
        signal,
        allowedExitCodes: QPDF_OK_AND_WARNING_CODES,
      });
    },

    async splitAll({ inputPath, outputDir, signal }): Promise<readonly string[]> {
      const outputTemplate = join(outputDir, 'page-%d.pdf');
      await runBinary('qpdf', ['--split-pages', inputPath, outputTemplate], {
        signal,
        allowedExitCodes: QPDF_OK_AND_WARNING_CODES,
      });

      const entries = await readdir(outputDir);
      const pdfFiles = entries
        .filter((name) => /^page-\d+\.pdf$/i.test(name))
        .sort((a, b) => parseTrailingPageNumber(a) - parseTrailingPageNumber(b))
        .map((name) => join(outputDir, name));

      if (pdfFiles.length === 0) {
        throw new AppError('CONVERSION_FAILED');
      }

      return pdfFiles;
    },
  };
}

export function createQpdfInspectEngine(): PdfInspectEngine {
  return {
    async isEncrypted({ inputPath, signal }): Promise<boolean> {
      try {
        const result = await runBinary('qpdf', ['--is-encrypted', inputPath], {
          signal,
          allowedExitCodes: QPDF_ENCRYPTION_CHECK_CODES,
        });
        return result.exitCode === 0;
      } catch (error) {
        if (error instanceof AppError && error.code === 'TIMEOUT') {
          throw error;
        }
        throw new AppError('CORRUPT_FILE', { cause: error });
      }
    },

    async getPageCount({ inputPath, signal }): Promise<number> {
      try {
        const result = await runBinary('qpdf', ['--show-npages', inputPath], {
          signal,
          allowedExitCodes: QPDF_OK_AND_WARNING_CODES,
        });
        const count = Number.parseInt(result.stdout.trim(), 10);
        if (!Number.isInteger(count) || count < 1) {
          throw new AppError('CORRUPT_FILE');
        }
        return count;
      } catch (error) {
        if (
          error instanceof AppError &&
          (error.code === 'TIMEOUT' || error.code === 'CORRUPT_FILE')
        ) {
          throw error;
        }
        throw new AppError('CORRUPT_FILE', { cause: error });
      }
    },
  };
}
