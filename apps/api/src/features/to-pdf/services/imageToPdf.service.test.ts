import { MAX_FILES_PER_REQUEST } from '@repo/shared';
import { describe, expect, it, vi } from 'vitest';

import { AppError } from '@/shared/errors/AppError';
import type { ImageToPdfRepository } from '../types/toPdf.types';
import { createImageToPdfService } from './imageToPdf.service';

const outputPaths = { createFilePath: () => '/tmp/job/out.pdf' };
const signal = new AbortController().signal;
const defaultOptions = { pageSize: 'fit', orientation: 'auto', margin: 'none' } as const;

describe('imageToPdfService', () => {
  it('converts images to images.pdf', async () => {
    const repository: ImageToPdfRepository = {
      convert: vi.fn().mockResolvedValue('/tmp/job/out.pdf'),
    };
    const service = createImageToPdfService(repository);

    const result = await service.convertImages({
      inputPaths: ['/tmp/a.jpg', '/tmp/b.png'],
      options: defaultOptions,
      outputPaths,
      signal,
    });

    expect(repository.convert).toHaveBeenCalledWith(
      ['/tmp/a.jpg', '/tmp/b.png'],
      defaultOptions,
      outputPaths,
      signal,
    );
    expect(result.fileName).toBe('images.pdf');
    expect(result.contentType).toBe('application/pdf');
  });

  it('rejects empty input with NO_FILE', async () => {
    const repository: ImageToPdfRepository = {
      convert: vi.fn(),
    };
    const service = createImageToPdfService(repository);

    await expect(
      service.convertImages({
        inputPaths: [],
        options: defaultOptions,
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'NO_FILE' });
  });

  it('rejects too many files with TOO_MANY_FILES', async () => {
    const repository: ImageToPdfRepository = {
      convert: vi.fn(),
    };
    const service = createImageToPdfService(repository);
    const inputPaths = Array.from({ length: MAX_FILES_PER_REQUEST + 1 }, (_, i) => `/tmp/${i}.jpg`);

    await expect(
      service.convertImages({
        inputPaths,
        options: defaultOptions,
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'TOO_MANY_FILES' });
  });
});
