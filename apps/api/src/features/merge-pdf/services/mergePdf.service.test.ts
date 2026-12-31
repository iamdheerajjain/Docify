import { MAX_SPLIT_MERGE_OUTPUT_PAGES } from '@repo/shared';
import { describe, expect, it, vi } from 'vitest';

import type { MergePdfRepository, OutputPathProvider } from '../types/mergePdf.types';
import { createMergePdfService } from './mergePdf.service';

function createStubOutputPaths(): OutputPathProvider {
  return {
    createFilePath: (ext) => `/tmp/stub/out.${ext ?? 'bin'}`,
  };
}

function createStubRepository(overrides?: Partial<MergePdfRepository>): MergePdfRepository {
  return {
    isEncrypted: vi.fn(async () => false),
    getPageCount: vi.fn(async () => 2),
    merge: vi.fn(async () => '/tmp/stub/out.pdf'),
    ...overrides,
  };
}

describe('mergePdf service', () => {
  it('merges valid PDFs and returns merged.pdf metadata', async () => {
    const repository = createStubRepository();
    const service = createMergePdfService(repository);
    const controller = new AbortController();

    const result = await service.mergePdfs({
      inputPaths: ['/tmp/a.pdf', '/tmp/b.pdf'],
      outputPaths: createStubOutputPaths(),
      signal: controller.signal,
    });

    expect(result).toEqual({
      filePath: '/tmp/stub/out.pdf',
      fileName: 'merged.pdf',
      contentType: 'application/pdf',
    });
    expect(repository.merge).toHaveBeenCalledTimes(1);
  });

  it('rejects fewer than 2 files with NO_FILE', async () => {
    const service = createMergePdfService(createStubRepository());
    await expect(
      service.mergePdfs({
        inputPaths: ['/tmp/a.pdf'],
        outputPaths: createStubOutputPaths(),
        signal: new AbortController().signal,
      }),
    ).rejects.toMatchObject({ code: 'NO_FILE' });
  });

  it('rejects encrypted PDFs with PASSWORD_PROTECTED', async () => {
    const repository = createStubRepository({
      isEncrypted: vi.fn(async (filePath: string) => filePath.endsWith('locked.pdf')),
    });
    const service = createMergePdfService(repository);

    await expect(
      service.mergePdfs({
        inputPaths: ['/tmp/ok.pdf', '/tmp/locked.pdf'],
        outputPaths: createStubOutputPaths(),
        signal: new AbortController().signal,
      }),
    ).rejects.toMatchObject({ code: 'PASSWORD_PROTECTED' });
    expect(repository.merge).not.toHaveBeenCalled();
  });

  it('rejects merged output exceeding max page limit with TOO_MANY_PAGES', async () => {
    const repository = createStubRepository({
      getPageCount: vi.fn(async () => Math.floor(MAX_SPLIT_MERGE_OUTPUT_PAGES / 2) + 1),
    });
    const service = createMergePdfService(repository);

    await expect(
      service.mergePdfs({
        inputPaths: ['/tmp/a.pdf', '/tmp/b.pdf'],
        outputPaths: createStubOutputPaths(),
        signal: new AbortController().signal,
      }),
    ).rejects.toMatchObject({ code: 'TOO_MANY_PAGES' });
    expect(repository.merge).not.toHaveBeenCalled();
  });
});
