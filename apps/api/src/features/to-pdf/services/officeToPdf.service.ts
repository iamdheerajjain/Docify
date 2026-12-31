import { getToolDefinition } from '@repo/shared';
import { extname } from 'node:path';

import { AppError } from '@/shared/errors/AppError';
import type {
  OfficeExtension,
  OfficeToPdfInput,
  OfficeToPdfRepository,
  ToPdfOutput,
} from '../types/toPdf.types';

export type OfficeToolSlug = 'word-to-pdf' | 'powerpoint-to-pdf' | 'excel-to-pdf';

export interface OfficeToPdfService {
  convertOffice(input: OfficeToPdfInput): Promise<ToPdfOutput>;
}

function parseOfficeExtension(fileName: string): OfficeExtension | null {
  const ext = extname(fileName).toLowerCase().replace(/^\./, '');
  switch (ext) {
    case 'doc':
    case 'docx':
    case 'ppt':
    case 'pptx':
    case 'xls':
    case 'xlsx':
      return ext;
    default:
      return null;
  }
}

function toPdfOutputName(originalFileName: string): string {
  const ext = extname(originalFileName);
  const base = ext ? originalFileName.slice(0, -ext.length) : originalFileName;
  const cleaned = base.trim();
  return cleaned ? `${cleaned}.pdf` : 'converted.pdf';
}

export function createOfficeToPdfService(
  repository: OfficeToPdfRepository,
  slug: OfficeToolSlug,
): OfficeToPdfService {
  const allowed = new Set(
    getToolDefinition(slug).acceptedExtensions.map((ext) => ext.toLowerCase()),
  );

  return {
    async convertOffice({
      inputPath,
      originalFileName,
      outputPaths,
      signal,
    }): Promise<ToPdfOutput> {
      const extension = parseOfficeExtension(originalFileName);
      if (!extension || !allowed.has(extension)) {
        throw new AppError('UNSUPPORTED_TYPE');
      }

      const filePath = await repository.convert(inputPath, extension, outputPaths, signal);
      return {
        filePath,
        fileName: toPdfOutputName(originalFileName),
        contentType: 'application/pdf',
      };
    },
  };
}
