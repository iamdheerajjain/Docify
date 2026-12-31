import { MAX_SPLIT_MERGE_OUTPUT_PAGES } from '@repo/shared';
import { describe, expect, it, vi } from 'vitest';

import { AppError } from '@/shared/errors/AppError';
import type { SplitPdfRepository } from '../types/splitPdf.types';
import { createSplitPdfService } from './splitPdf.service';

function createRepository(overrides?: Partial<SplitPdfRepository>): SplitPdfRepository {
  return {
    isEncrypted: vi.fn().mockResolvedValue(false),
    getPageCount: vi.fn().mockResolvedValue(5),
    extractRanges: vi.fn().mockResolvedValue('/tmp/split.pdf'),
    splitAll: vi.fn().mockResolvedValue({ filePath: '/tmp/split-pages.zip', count: 5 }),
    ...overrides,
  };
}

const outputPaths = { dir: '/tmp/job', createFilePath: () => '/tmp/job/out.pdf' };
const signal = new AbortController().signal;

describe('splitPdfService', () => {
  it('extracts normalized page ranges to a single PDF', async () => {
    const repo = createRepository();
    const service = createSplitPdfService(repo);

    const result = await service.splitPdf({
      inputPath: '/tmp/in.pdf',
      options: { mode: 'ranges', ranges: '1-2, 4' },
      outputPaths,
      signal,
    });

    expect(repo.extractRanges).toHaveBeenCalledWith('/tmp/in.pdf', '1-2,4', outputPaths, signal);
    expect(result.fileName).toBe('split.pdf');
    expect(result.contentType).toBe('application/pdf');
  });

  it('returns a zip when splitting all pages of a multi-page PDF', async () => {
    const repo = createRepository();
    const service = createSplitPdfService(repo);

    const result = await service.splitPdf({
      inputPath: '/tmp/in.pdf',
      options: { mode: 'all' },
      outputPaths,
      signal,
    });

    expect(result.fileName).toBe('split-pages.zip');
    expect(result.contentType).toBe('application/zip');
  });

  it('returns a single PDF when splitting all pages of a one-page PDF', async () => {
    const repo = createRepository({
      getPageCount: vi.fn().mockResolvedValue(1),
      splitAll: vi.fn().mockResolvedValue({ filePath: '/tmp/page-1.pdf', count: 1 }),
    });
    const service = createSplitPdfService(repo);

    const result = await service.splitPdf({
      inputPath: '/tmp/in.pdf',
      options: { mode: 'all' },
      outputPaths,
      signal,
    });

    expect(result.fileName).toBe('page-1.pdf');
    expect(result.contentType).toBe('application/pdf');
  });

  it('rejects password protected PDFs', async () => {
    const repo = createRepository({ isEncrypted: vi.fn().mockResolvedValue(true) });
    const service = createSplitPdfService(repo);

    await expect(
      service.splitPdf({
        inputPath: '/tmp/in.pdf',
        options: { mode: 'all' },
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'PASSWORD_PROTECTED' });
  });

  it('rejects PDFs exceeding MAX_SPLIT_MERGE_OUTPUT_PAGES', async () => {
    const repo = createRepository({
      getPageCount: vi.fn().mockResolvedValue(MAX_SPLIT_MERGE_OUTPUT_PAGES + 1),
    });
    const service = createSplitPdfService(repo);

    await expect(
      service.splitPdf({
        inputPath: '/tmp/in.pdf',
        options: { mode: 'all' },
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'TOO_MANY_PAGES' });
  });
});
