import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { AppError } from '@/shared/errors/AppError';
import { createZipArchive } from '@/shared/utils/createZip';
import { validateHtmlZip } from './validateHtmlZip';

describe('validateHtmlZip', () => {
  it('accepts a zip containing index.html at root', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'docify-zip-ok-'));
    try {
      const htmlPath = join(dir, 'index.html');
      const zipPath = join(dir, 'site.zip');
      await writeFile(htmlPath, '<h1>Hello</h1>', 'utf8');
      await createZipArchive([{ filePath: htmlPath, name: 'index.html' }], zipPath);

      await expect(validateHtmlZip(zipPath)).resolves.toBeUndefined();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('rejects a zip without index.html at root', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'docify-zip-missing-'));
    try {
      const htmlPath = join(dir, 'page.html');
      const zipPath = join(dir, 'site.zip');
      await writeFile(htmlPath, '<h1>Hello</h1>', 'utf8');
      await createZipArchive([{ filePath: htmlPath, name: 'nested/index.html' }], zipPath);

      await expect(validateHtmlZip(zipPath)).rejects.toMatchObject<Partial<AppError>>({
        code: 'INVALID_OPTIONS',
      });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('rejects a zip with path traversal entries', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'docify-zip-traversal-'));
    try {
      const htmlPath = join(dir, 'index.html');
      const zipPath = join(dir, 'site.zip');
      await writeFile(htmlPath, '<h1>Hello</h1>', 'utf8');
      await createZipArchive([{ filePath: htmlPath, name: 'xx/index.html' }], zipPath);

      const raw = await readFile(zipPath);
      const patched = Buffer.from(raw);
      const marker = Buffer.from('xx/index.html', 'ascii');
      const replacement = Buffer.from('../index.html', 'ascii');
      let offset = patched.indexOf(marker);
      while (offset !== -1) {
        replacement.copy(patched, offset);
        offset = patched.indexOf(marker, offset + replacement.length);
      }
      await writeFile(zipPath, patched);

      await expect(validateHtmlZip(zipPath)).rejects.toBeInstanceOf(AppError);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
