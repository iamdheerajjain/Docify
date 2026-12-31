import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import { loadEnv } from '@/config/env';
import { createMockEngines } from '@/shared/engines/mock/createMockEngines';
import { createLogger } from '@/shared/logger/logger';
import { createZipArchive } from '@/shared/utils/createZip';

function buildTestApp() {
  return createApp({
    engines: createMockEngines(),
    config: loadEnv({ NODE_ENV: 'test', WEB_ORIGIN: 'http://localhost:5173', ENGINE_MODE: 'mock' }),
    logger: createLogger('test'),
  });
}

describe('Phase 7 API endpoints (mock mode)', () => {
  it('POST /api/v1/to-pdf/html-to-pdf converts a valid UTF-8 HTML file and validates options', async () => {
    const app = buildTestApp();
    const htmlBuffer = Buffer.from(
      '<!doctype html><html><body><h1>Test</h1></body></html>',
      'utf8',
    );

    const okResponse = await request(app)
      .post('/api/v1/to-pdf/html-to-pdf')
      .field('options', JSON.stringify({ pageSize: 'letter' }))
      .attach('files', htmlBuffer, 'invoice.html');

    expect(okResponse.status).toBe(200);
    expect(okResponse.headers['content-type']).toContain('application/pdf');
    expect(okResponse.headers['content-disposition']).toContain('invoice.pdf');

    const badOptions = await request(app)
      .post('/api/v1/to-pdf/html-to-pdf')
      .field('options', JSON.stringify({ pageSize: 'a3' }))
      .attach('files', htmlBuffer, 'invoice.html');

    expect(badOptions.status).toBe(400);
    expect(badOptions.body.error.code).toBe('INVALID_OPTIONS');
  });

  it('POST /api/v1/to-pdf/html-to-pdf rejects binary file masquerading as HTML', async () => {
    const app = buildTestApp();
    const binaryBuffer = Buffer.from([0x00, 0xff, 0xfe, 0x01]);

    const response = await request(app)
      .post('/api/v1/to-pdf/html-to-pdf')
      .attach('files', binaryBuffer, 'bad.html');

    expect(response.status).toBe(415);
    expect(response.body.error.code).toBe('UNSUPPORTED_TYPE');
  });

  it('POST /api/v1/to-pdf/html-to-pdf accepts a zip archive', async () => {
    const app = buildTestApp();
    const dir = await mkdtemp(join(tmpdir(), 'docify-p7-zip-'));
    try {
      const htmlPath = join(dir, 'index.html');
      const zipPath = join(dir, 'site.zip');
      await writeFile(htmlPath, '<h1>Hello</h1>', 'utf8');
      await createZipArchive([{ filePath: htmlPath, name: 'index.html' }], zipPath);
      const zipBuffer = await readFile(zipPath);

      const response = await request(app)
        .post('/api/v1/to-pdf/html-to-pdf')
        .attach('files', zipBuffer, 'site.zip');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('application/pdf');
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('POST /api/v1/to-pdf/word-to-pdf rejects a non-Word file with UNSUPPORTED_TYPE', async () => {
    const app = buildTestApp();
    const response = await request(app)
      .post('/api/v1/to-pdf/word-to-pdf')
      .attach('files', Buffer.from('not a docx'), 'fake.docx');

    expect(response.status).toBe(415);
    expect(response.body.error.code).toBe('UNSUPPORTED_TYPE');
  });

  it('POST /api/v1/to-pdf/powerpoint-to-pdf rejects a non-PPT file with UNSUPPORTED_TYPE', async () => {
    const app = buildTestApp();
    const response = await request(app)
      .post('/api/v1/to-pdf/powerpoint-to-pdf')
      .attach('files', Buffer.from('not a pptx'), 'fake.pptx');

    expect(response.status).toBe(415);
    expect(response.body.error.code).toBe('UNSUPPORTED_TYPE');
  });

  it('POST /api/v1/to-pdf/excel-to-pdf rejects a non-Excel file with UNSUPPORTED_TYPE', async () => {
    const app = buildTestApp();
    const response = await request(app)
      .post('/api/v1/to-pdf/excel-to-pdf')
      .attach('files', Buffer.from('not an xlsx'), 'fake.xlsx');

    expect(response.status).toBe(415);
    expect(response.body.error.code).toBe('UNSUPPORTED_TYPE');
  });
});
