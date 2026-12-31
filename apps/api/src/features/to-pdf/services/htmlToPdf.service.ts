import { extname } from 'node:path';

import { AppError } from '@/shared/errors/AppError';
import type {
  HtmlExtension,
  HtmlToPdfInput,
  HtmlToPdfRepository,
  ToPdfOutput,
} from '../types/toPdf.types';

export interface HtmlToPdfService {
  convertHtml(input: HtmlToPdfInput): Promise<ToPdfOutput>;
}

function parseHtmlExtension(fileName: string): HtmlExtension | null {
  const ext = extname(fileName).toLowerCase().replace(/^\./, '');
  if (ext === 'html' || ext === 'zip') {
    return ext;
  }
  return null;
}

function toPdfOutputName(originalFileName: string): string {
  const ext = extname(originalFileName);
  const base = ext ? originalFileName.slice(0, -ext.length) : originalFileName;
  const cleaned = base.trim();
  return cleaned ? `${cleaned}.pdf` : 'converted.pdf';
}

export function createHtmlToPdfService(repository: HtmlToPdfRepository): HtmlToPdfService {
  return {
    async convertHtml({
      inputPath,
      originalFileName,
      options,
      outputPaths,
      signal,
    }): Promise<ToPdfOutput> {
      const extension = parseHtmlExtension(originalFileName);
      if (!extension) {
        throw new AppError('UNSUPPORTED_TYPE');
      }

      const filePath = await repository.convert(inputPath, extension, options, outputPaths, signal);
      return {
        filePath,
        fileName: toPdfOutputName(originalFileName),
        contentType: 'application/pdf',
      };
    },
  };
}
