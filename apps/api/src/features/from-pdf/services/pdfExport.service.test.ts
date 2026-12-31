import { MAX_ADOBE_INPUT_PAGES } from '@repo/shared';
import { describe, expect, it, vi } from 'vitest';

import { AppError } from '@/shared/errors/AppError';
import type { PdfExportRepository } from '../types/fromPdf.types';
import { createPdfExportService } from './pdfExport.service';

function createRepository(overrides?: Partial<PdfExportRepository>): PdfExportRepository {
  return {
    isEncrypted: vi.fn().mockResolvedValue(false),
    getPageCount: vi.fn().mockResolvedValue(5),
    exportPdf: vi.fn().mockResolvedValue('/tmp/job/out.docx'),
    ...overrides,
  };
}

const outputPaths = { dir: '/tmp/job', createFilePath: () => '/tmp/job/out.docx' };
const signal = new AbortController().signal;

describe('pdfExportService', () => {
  it('exports a PDF to docx with the requested OCR locale', async () => {
    const repo = createRepository();
    const service = createPdfExportService(repo);

    const result = await service.exportPdf({
      inputPath: '/tmp/in.pdf',
      originalFileName: 'report.pdf',
      target: 'docx',
      options: { ocrLocale: 'fr-FR' },
      outputPaths,
      signal,
    });

    expect(repo.exportPdf).toHaveBeenCalledWith(
      '/tmp/in.pdf',
      'docx',
      'fr-FR',
      outputPaths,
      signal,
    );
    expect(result.fileName).toBe('report.docx');
    expect(result.contentType).toBe(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    );
  });

  it('rejects password protected PDFs before calling Adobe', async () => {
    const repo = createRepository({ isEncrypted: vi.fn().mockResolvedValue(true) });
    const service = createPdfExportService(repo);

    await expect(
      service.exportPdf({
        inputPath: '/tmp/in.pdf',
        originalFileName: 'locked.pdf',
        target: 'pptx',
        options: { ocrLocale: 'en-US' },
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'PASSWORD_PROTECTED' });
    expect(repo.exportPdf).not.toHaveBeenCalled();
  });

  it('rejects PDFs over MAX_ADOBE_INPUT_PAGES before calling Adobe', async () => {
    const repo = createRepository({
      getPageCount: vi.fn().mockResolvedValue(MAX_ADOBE_INPUT_PAGES + 1),
    });
    const service = createPdfExportService(repo);

    await expect(
      service.exportPdf({
        inputPath: '/tmp/in.pdf',
        originalFileName: 'huge.pdf',
        target: 'xlsx',
        options: { ocrLocale: 'en-US' },
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'TOO_MANY_PAGES' });
    expect(repo.exportPdf).not.toHaveBeenCalled();
  });
});
