import { MAX_PDF_TO_JPG_PAGES } from '@repo/shared';
import { describe, expect, it, vi } from 'vitest';

import { AppError } from '@/shared/errors/AppError';
import type { PdfToJpgRepository } from '../types/fromPdf.types';
import { createPdfToJpgService } from './pdfToJpg.service';

function createRepository(overrides?: Partial<PdfToJpgRepository>): PdfToJpgRepository {
  return {
    isEncrypted: vi.fn().mockResolvedValue(false),
    getPageCount: vi.fn().mockResolvedValue(1),
    convert: vi.fn().mockResolvedValue({ filePath: '/tmp/page-1.jpg', count: 1 }),
    ...overrides,
  };
}

const outputPaths = { dir: '/tmp/job', createFilePath: () => '/tmp/job/out.zip' };
const signal = new AbortController().signal;

describe('pdfToJpgService', () => {
  it('returns a single jpg for a one-page PDF', async () => {
    const repo = createRepository();
    const service = createPdfToJpgService(repo);

    const result = await service.convertPdf({
      inputPath: '/tmp/in.pdf',
      options: { dpi: 150, format: 'jpg' },
      outputPaths,
      signal,
    });

    expect(result.fileName).toBe('page-1.jpg');
    expect(result.contentType).toBe('image/jpeg');
  });

  it('returns a zip for a multi-page PDF', async () => {
    const repo = createRepository({
      getPageCount: vi.fn().mockResolvedValue(3),
      convert: vi.fn().mockResolvedValue({ filePath: '/tmp/pdf-images.zip', count: 3 }),
    });
    const service = createPdfToJpgService(repo);

    const result = await service.convertPdf({
      inputPath: '/tmp/in.pdf',
      options: { dpi: 200, format: 'jpg' },
      outputPaths,
      signal,
    });

    expect(result.fileName).toBe('pdf-images.zip');
    expect(result.contentType).toBe('application/zip');
  });

  it('rejects password protected PDFs', async () => {
    const repo = createRepository({ isEncrypted: vi.fn().mockResolvedValue(true) });
    const service = createPdfToJpgService(repo);

    await expect(
      service.convertPdf({
        inputPath: '/tmp/in.pdf',
        options: { dpi: 96, format: 'jpg' },
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'PASSWORD_PROTECTED' });
  });

  it('rejects PDFs exceeding MAX_PDF_TO_JPG_PAGES', async () => {
    const repo = createRepository({
      getPageCount: vi.fn().mockResolvedValue(MAX_PDF_TO_JPG_PAGES + 1),
    });
    const service = createPdfToJpgService(repo);

    await expect(
      service.convertPdf({
        inputPath: '/tmp/in.pdf',
        options: { dpi: 150, format: 'jpg' },
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'TOO_MANY_PAGES' });
  });
});
