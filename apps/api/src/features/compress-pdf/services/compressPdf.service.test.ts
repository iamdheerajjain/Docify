import { MAX_ADOBE_INPUT_PAGES } from '@repo/shared';
import { describe, expect, it, vi } from 'vitest';

import { AppError } from '@/shared/errors/AppError';
import type { CompressPdfRepository } from '../types/compressPdf.types';
import { createCompressPdfService } from './compressPdf.service';

function createRepository(overrides?: Partial<CompressPdfRepository>): CompressPdfRepository {
  return {
    isEncrypted: vi.fn().mockResolvedValue(false),
    getPageCount: vi.fn().mockResolvedValue(10),
    compress: vi.fn().mockResolvedValue('/tmp/job/out.pdf'),
    ...overrides,
  };
}

const outputPaths = { createFilePath: () => '/tmp/job/out.pdf' };
const signal = new AbortController().signal;

describe('compressPdfService', () => {
  it('compresses a PDF and appends -compressed to the filename', async () => {
    const repo = createRepository();
    const service = createCompressPdfService(repo);

    const result = await service.compressPdf({
      inputPath: '/tmp/in.pdf',
      originalFileName: 'brochure.pdf',
      options: { level: 'high', engine: 'adobe' },
      outputPaths,
      signal,
    });

    expect(repo.compress).toHaveBeenCalledWith('/tmp/in.pdf', 'high', 'adobe', outputPaths, signal);
    expect(result.fileName).toBe('brochure-compressed.pdf');
    expect(result.contentType).toBe('application/pdf');
  });

  it('rejects password protected PDFs before calling Adobe', async () => {
    const repo = createRepository({ isEncrypted: vi.fn().mockResolvedValue(true) });
    const service = createCompressPdfService(repo);

    await expect(
      service.compressPdf({
        inputPath: '/tmp/in.pdf',
        originalFileName: 'locked.pdf',
        options: { level: 'medium', engine: 'adobe' },
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'PASSWORD_PROTECTED' });
    expect(repo.compress).not.toHaveBeenCalled();
  });

  it('rejects PDFs over MAX_ADOBE_INPUT_PAGES before calling Adobe', async () => {
    const repo = createRepository({
      getPageCount: vi.fn().mockResolvedValue(MAX_ADOBE_INPUT_PAGES + 1),
    });
    const service = createCompressPdfService(repo);

    await expect(
      service.compressPdf({
        inputPath: '/tmp/in.pdf',
        originalFileName: 'huge.pdf',
        options: { level: 'low', engine: 'adobe' },
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'TOO_MANY_PAGES' });
    expect(repo.compress).not.toHaveBeenCalled();
  });
});
