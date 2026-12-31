import { MAX_PDF_TO_JPG_PAGES, type PdfImageFormat } from '@repo/shared';

import { AppError } from '@/shared/errors/AppError';
import type { FromPdfOutput, PdfToJpgInput, PdfToJpgRepository } from '../types/fromPdf.types';

export interface PdfToJpgService {
  convertPdf(input: PdfToJpgInput): Promise<FromPdfOutput>;
}

const FORMAT_MIME_TYPES: Readonly<Record<PdfImageFormat, string>> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  tiff: 'image/tiff',
  webp: 'image/webp',
};

export function createPdfToJpgService(repository: PdfToJpgRepository): PdfToJpgService {
  return {
    async convertPdf({ inputPath, options, outputPaths, signal }): Promise<FromPdfOutput> {
      const encrypted = await repository.isEncrypted(inputPath, signal);
      if (encrypted) {
        throw new AppError('PASSWORD_PROTECTED');
      }

      const pageCount = await repository.getPageCount(inputPath, signal);
      if (pageCount > MAX_PDF_TO_JPG_PAGES) {
        throw new AppError('TOO_MANY_PAGES');
      }

      const format = options.format ?? 'jpg';
      const result = await repository.convert(inputPath, options.dpi, format, outputPaths, signal);
      if (result.count === 1) {
        return {
          filePath: result.filePath,
          fileName: `page-1.${format}`,
          contentType: FORMAT_MIME_TYPES[format],
        };
      }

      return {
        filePath: result.filePath,
        fileName: 'pdf-images.zip',
        contentType: 'application/zip',
      };
    },
  };
}
