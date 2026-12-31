import { describe, expect, it, vi } from 'vitest';

import { AppError } from '@/shared/errors/AppError';
import type { OfficeToPdfRepository } from '../types/toPdf.types';
import { createOfficeToPdfService } from './officeToPdf.service';

const outputPaths = { createFilePath: () => '/tmp/job/out.pdf' };
const signal = new AbortController().signal;

describe('officeToPdfService', () => {
  it('converts a valid Word file and preserves base name as PDF', async () => {
    const repository: OfficeToPdfRepository = {
      convert: vi.fn().mockResolvedValue('/tmp/job/out.pdf'),
    };
    const service = createOfficeToPdfService(repository, 'word-to-pdf');

    const result = await service.convertOffice({
      inputPath: '/tmp/job/in.docx',
      originalFileName: 'Quarterly Report.docx',
      outputPaths,
      signal,
    });

    expect(repository.convert).toHaveBeenCalledWith(
      '/tmp/job/in.docx',
      'docx',
      outputPaths,
      signal,
    );
    expect(result.fileName).toBe('Quarterly Report.pdf');
    expect(result.contentType).toBe('application/pdf');
  });

  it('rejects extensions not allowed for the route', async () => {
    const repository: OfficeToPdfRepository = {
      convert: vi.fn(),
    };
    const service = createOfficeToPdfService(repository, 'word-to-pdf');

    await expect(
      service.convertOffice({
        inputPath: '/tmp/job/in.xlsx',
        originalFileName: 'sheet.xlsx',
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'UNSUPPORTED_TYPE' });
  });
});
