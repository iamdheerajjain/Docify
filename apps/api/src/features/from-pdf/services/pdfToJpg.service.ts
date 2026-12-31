import { MAX_PDF_TO_JPG_PAGES } from '@repo/shared';

import { AppError } from '@/shared/errors/AppError';
import type { FromPdfOutput, PdfToJpgInput, PdfToJpgRepository } from '../types/fromPdf.types';

export interface PdfToJpgService {
  convertPdf(input: PdfToJpgInput): Promise<FromPdfOutput>;
}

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

      const result = await repository.convert(inputPath, options.dpi, outputPaths, signal);
      if (result.count === 1) {
        return {
          filePath: result.filePath,
          fileName: 'page-1.jpg',
          contentType: 'image/jpeg',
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
