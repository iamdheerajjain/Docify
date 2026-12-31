import { describe, expect, it, vi } from 'vitest';

import { AppError } from '@/shared/errors/AppError';
import type { PdfToPdfaRepository } from '../types/fromPdf.types';
import { createPdfToPdfaService } from './pdfToPdfa.service';

const outputPaths = { dir: '/tmp/job', createFilePath: () => '/tmp/job/out.pdf' };
const signal = new AbortController().signal;

describe('pdfToPdfaService', () => {
  it('converts a PDF to PDF/A-2b and appends -pdfa to the filename', async () => {
    const repo: PdfToPdfaRepository = {
      isEncrypted: vi.fn().mockResolvedValue(false),
      convert: vi.fn().mockResolvedValue('/tmp/job/out.pdf'),
    };
    const service = createPdfToPdfaService(repo);

    const result = await service.convertToPdfa({
      inputPath: '/tmp/in.pdf',
      originalFileName: 'contract.pdf',
      outputPaths,
      signal,
    });

    expect(repo.convert).toHaveBeenCalledWith('/tmp/in.pdf', outputPaths, signal);
    expect(result.fileName).toBe('contract-pdfa.pdf');
    expect(result.contentType).toBe('application/pdf');
  });

  it('rejects password protected PDFs', async () => {
    const repo: PdfToPdfaRepository = {
      isEncrypted: vi.fn().mockResolvedValue(true),
      convert: vi.fn(),
    };
    const service = createPdfToPdfaService(repo);

    await expect(
      service.convertToPdfa({
        inputPath: '/tmp/in.pdf',
        originalFileName: 'locked.pdf',
        outputPaths,
        signal,
      }),
    ).rejects.toMatchObject<Partial<AppError>>({ code: 'PASSWORD_PROTECTED' });
    expect(repo.convert).not.toHaveBeenCalled();
  });
});
