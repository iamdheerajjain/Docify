import { describe, expect, it, vi } from 'vitest';

import { AppError } from '@/shared/errors/AppError';
import type { HtmlToPdfRepository } from '../types/toPdf.types';
import { createHtmlToPdfService } from './htmlToPdf.service';

const outputPaths = { createFilePath: () => '/tmp/job/out.pdf' };
const signal = new AbortController().signal;

describe('htmlToPdfService', () => {
  it('converts html input with validated options', async () => {
    const repository: HtmlToPdfRepository = {
      convert: vi.fn().mockResolvedValue('/tmp/job/out.pdf'),
    };
    const service = createHtmlToPdfService(repository);

    const result = await service.convertHtml({
      inputPath: '/tmp/job/in.html',
      originalFileName: 'invoice.html',
      options: { pageSize: 'letter' },
      outputPaths,
      signal,
    });

    expect(repository.convert).toHaveBeenCalledWith(
      '/tmp/job/in.html',
      'html',
      { pageSize: 'letter' },
      outputPaths,
      signal,
    );
    expect(result.fileName).toBe('invoice.pdf');
    expect(result.contentType).toBe('application/pdf');
  });

  it('rejects unsupported extensions', async () => {
    const repository: HtmlToPdfRepository = {
      convert: vi.fn(),
    };
    const service = createHtmlToPdfService(repository);

    await expect(
      service.convertHtml({
        inputPath: '/tmp/job/in.txt',
        originalFileName: 'notes.txt',
        options: { pageSize: 'a4' },
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'UNSUPPORTED_TYPE' });
  });
});
