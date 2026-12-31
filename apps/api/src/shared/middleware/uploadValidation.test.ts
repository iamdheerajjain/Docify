import { access } from 'node:fs/promises';
import { imageToPdfOptionsSchema } from '@repo/shared';
import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createLogger } from '@/shared/logger/logger';
import { createConcurrencyLimiter } from './concurrencyLimit';
import { createErrorHandler } from './errorHandler';
import { createParseOptionsMiddleware } from './parseOptions';
import { requestId } from './requestId';
import { createUploadMiddleware } from './upload';
import { createValidateFileTypeMiddleware } from './validateFileType';
import { attachJobWorkspace } from './workspace';

const MINIMAL_PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n', 'ascii');
const VALID_HTML = Buffer.from('<!doctype html><html><body>Hello</body></html>', 'utf8');
const INVALID_UTF8 = Buffer.from([0xff, 0xfe, 0x00, 0x01]);

async function exists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function waitForMissing(targetPath: string, timeoutMs: number = 1000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (!(await exists(targetPath))) {
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  return !(await exists(targetPath));
}

function buildUploadTestApp(options?: {
  acceptedExtensions?: readonly string[];
  minFiles?: number;
  maxFiles?: number;
  maxFileSizeBytes?: number;
}) {
  const dirs: string[] = [];
  const app = express();
  app.use(requestId);
  app.post(
    '/upload',
    createConcurrencyLimiter({ maxActive: 1, maxWaiting: 1 }),
    attachJobWorkspace,
    (req, _res, next) => {
      if (req.workspace) {
        dirs.push(req.workspace.dir);
      }
      next();
    },
    createUploadMiddleware({
      minFiles: options?.minFiles ?? 1,
      maxFiles: options?.maxFiles ?? 2,
      ...(options?.maxFileSizeBytes !== undefined
        ? { maxFileSizeBytes: options.maxFileSizeBytes }
        : {}),
    }),
    createValidateFileTypeMiddleware(options?.acceptedExtensions ?? ['pdf']),
    createParseOptionsMiddleware(imageToPdfOptionsSchema),
    (req, res) => {
      res.status(200).json({ ok: true, options: req.validatedOptions });
    },
  );
  app.use(createErrorHandler(createLogger('test')));
  return { app, dirs };
}

describe('upload validation and workspace cleanup pipeline', () => {
  it('accepts a valid PDF signature and cleans up the workspace', async () => {
    const { app, dirs } = buildUploadTestApp();
    const response = await request(app)
      .post('/upload')
      .attach('files', MINIMAL_PDF, 'report.pdf')
      .field('options', JSON.stringify({ pageSize: 'a4' }));

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      ok: true,
      options: { pageSize: 'a4', orientation: 'auto', margin: 'none' },
    });
    expect(dirs).toHaveLength(1);
    const dir = dirs[0];
    expect(dir).toBeDefined();
    if (dir) {
      expect(await waitForMissing(dir)).toBe(true);
    }
  });

  it('rejects a spoofed PDF extension and cleans up the workspace', async () => {
    const { app, dirs } = buildUploadTestApp();
    const response = await request(app)
      .post('/upload')
      .attach('files', Buffer.from('not a pdf'), 'fake.pdf');

    expect(response.status).toBe(415);
    expect(response.body.error.code).toBe('UNSUPPORTED_TYPE');
    const dir = dirs[0];
    expect(dir).toBeDefined();
    if (dir) {
      expect(await waitForMissing(dir)).toBe(true);
    }
  });

  it('rejects missing files with NO_FILE and cleans up the workspace', async () => {
    const { app, dirs } = buildUploadTestApp();
    const response = await request(app).post('/upload');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('NO_FILE');
    const dir = dirs[0];
    expect(dir).toBeDefined();
    if (dir) {
      expect(await waitForMissing(dir)).toBe(true);
    }
  });

  it('rejects oversized files with FILE_TOO_LARGE', async () => {
    const { app, dirs } = buildUploadTestApp({ maxFileSizeBytes: 10 });
    const response = await request(app).post('/upload').attach('files', MINIMAL_PDF, 'large.pdf');

    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe('FILE_TOO_LARGE');
    const dir = dirs[0];
    expect(dir).toBeDefined();
    if (dir) {
      expect(await waitForMissing(dir)).toBe(true);
    }
  });

  it('rejects too many files with TOO_MANY_FILES', async () => {
    const { app, dirs } = buildUploadTestApp({ maxFiles: 1 });
    const response = await request(app)
      .post('/upload')
      .attach('files', MINIMAL_PDF, 'one.pdf')
      .attach('files', MINIMAL_PDF, 'two.pdf');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('TOO_MANY_FILES');
    const dir = dirs[0];
    expect(dir).toBeDefined();
    if (dir) {
      expect(await waitForMissing(dir)).toBe(true);
    }
  });

  it('rejects invalid JSON and unknown option keys with INVALID_OPTIONS', async () => {
    const { app } = buildUploadTestApp();

    const badJson = await request(app)
      .post('/upload')
      .attach('files', MINIMAL_PDF, 'report.pdf')
      .field('options', '{not-json');
    expect(badJson.status).toBe(400);
    expect(badJson.body.error.code).toBe('INVALID_OPTIONS');

    const unknownKey = await request(app)
      .post('/upload')
      .attach('files', MINIMAL_PDF, 'report.pdf')
      .field('options', JSON.stringify({ unknownKey: true }));
    expect(unknownKey.status).toBe(400);
    expect(unknownKey.body.error.code).toBe('INVALID_OPTIONS');
  });

  it('accepts valid UTF-8 HTML and rejects invalid UTF-8 HTML', async () => {
    const { app } = buildUploadTestApp({ acceptedExtensions: ['html'] });

    const ok = await request(app).post('/upload').attach('files', VALID_HTML, 'index.html');
    expect(ok.status).toBe(200);

    const bad = await request(app).post('/upload').attach('files', INVALID_UTF8, 'index.html');
    expect(bad.status).toBe(415);
    expect(bad.body.error.code).toBe('UNSUPPORTED_TYPE');
  });
});
