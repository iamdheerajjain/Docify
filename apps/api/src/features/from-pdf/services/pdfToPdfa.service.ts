import { extname } from 'node:path';

import { AppError } from '@/shared/errors/AppError';
import type { FromPdfOutput, PdfToPdfaInput, PdfToPdfaRepository } from '../types/fromPdf.types';

export interface PdfToPdfaService {
  convertToPdfa(input: PdfToPdfaInput): Promise<FromPdfOutput>;
}

function toPdfaFileName(originalFileName: string): string {
  const ext = extname(originalFileName);
  const base = ext ? originalFileName.slice(0, -ext.length) : originalFileName;
  const cleaned = base.trim();
  return cleaned ? `${cleaned}-pdfa.pdf` : 'document-pdfa.pdf';
}

export function createPdfToPdfaService(repository: PdfToPdfaRepository): PdfToPdfaService {
  return {
    async convertToPdfa({
      inputPath,
      originalFileName,
      outputPaths,
      signal,
    }): Promise<FromPdfOutput> {
      const encrypted = await repository.isEncrypted(inputPath, signal);
      if (encrypted) {
        throw new AppError('PASSWORD_PROTECTED');
      }

      const filePath = await repository.convert(inputPath, outputPaths, signal);
      return {
        filePath,
        fileName: toPdfaFileName(originalFileName),
        contentType: 'application/pdf',
      };
    },
  };
}
