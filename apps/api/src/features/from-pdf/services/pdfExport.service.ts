import { extname } from 'node:path';
import { MAX_ADOBE_INPUT_PAGES } from '@repo/shared';

import { AppError } from '@/shared/errors/AppError';
import type {
  FromPdfOutput,
  PdfExportInput,
  PdfExportRepository,
  PdfExportTarget,
} from '../types/fromPdf.types';

export interface PdfExportService {
  exportPdf(input: PdfExportInput): Promise<FromPdfOutput>;
}

const TARGET_CONTENT_TYPES: Readonly<Record<PdfExportTarget, string>> = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

function toExportFileName(originalFileName: string, target: PdfExportTarget): string {
  const ext = extname(originalFileName);
  const base = ext ? originalFileName.slice(0, -ext.length) : originalFileName;
  const cleaned = base.trim();
  return cleaned ? `${cleaned}.${target}` : `converted.${target}`;
}

export function createPdfExportService(repository: PdfExportRepository): PdfExportService {
  return {
    async exportPdf({
      inputPath,
      originalFileName,
      target,
      options,
      outputPaths,
      signal,
    }): Promise<FromPdfOutput> {
      const encrypted = await repository.isEncrypted(inputPath, signal);
      if (encrypted) {
        throw new AppError('PASSWORD_PROTECTED');
      }

      const pageCount = await repository.getPageCount(inputPath, signal);
      if (pageCount > MAX_ADOBE_INPUT_PAGES) {
        throw new AppError('TOO_MANY_PAGES');
      }

      const filePath = await repository.exportPdf(
        inputPath,
        target,
        options.ocrLocale,
        outputPaths,
        signal,
      );

      return {
        filePath,
        fileName: toExportFileName(originalFileName, target),
        contentType: TARGET_CONTENT_TYPES[target],
      };
    },
  };
}
