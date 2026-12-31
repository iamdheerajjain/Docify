import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import { loadEnv } from '@/config/env';
import { createMockEngines } from '@/shared/engines/mock/createMockEngines';
import { createLogger } from '@/shared/logger/logger';

const MINIMAL_PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n', 'ascii');

function buildTestApp() {
  return createApp({
    engines: createMockEngines(),
    config: loadEnv({ NODE_ENV: 'test', WEB_ORIGIN: 'http://localhost:5173', ENGINE_MODE: 'mock' }),
    logger: createLogger('test'),
  });
}

describe('Phase 8 API endpoints (mock mode)', () => {
  it('POST /api/v1/from-pdf/pdf-to-word exports a PDF and validates ocrLocale', async () => {
    const app = buildTestApp();

    const okResponse = await request(app)
      .post('/api/v1/from-pdf/pdf-to-word')
      .field('options', JSON.stringify({ ocrLocale: 'en-GB' }))
      .attach('files', MINIMAL_PDF, 'report.pdf');

    expect(okResponse.status).toBe(200);
    expect(okResponse.headers['content-disposition']).toContain('report.docx');

    const badOptions = await request(app)
      .post('/api/v1/from-pdf/pdf-to-word')
      .field('options', JSON.stringify({ ocrLocale: 'xx-XX' }))
      .attach('files', MINIMAL_PDF, 'report.pdf');

    expect(badOptions.status).toBe(400);
    expect(badOptions.body.error.code).toBe('INVALID_OPTIONS');
  });

  it('POST /api/v1/from-pdf/pdf-to-powerpoint exports to pptx', async () => {
    const app = buildTestApp();
    const response = await request(app)
      .post('/api/v1/from-pdf/pdf-to-powerpoint')
      .attach('files', MINIMAL_PDF, 'deck.pdf');

    expect(response.status).toBe(200);
    expect(response.headers['content-disposition']).toContain('deck.pptx');
  });

  it('POST /api/v1/from-pdf/pdf-to-excel exports to xlsx', async () => {
    const app = buildTestApp();
    const response = await request(app)
      .post('/api/v1/from-pdf/pdf-to-excel')
      .attach('files', MINIMAL_PDF, 'table.pdf');

    expect(response.status).toBe(200);
    expect(response.headers['content-disposition']).toContain('table.xlsx');
  });

  it('POST /api/v1/compress-pdf compresses a PDF and validates level', async () => {
    const app = buildTestApp();

    const okResponse = await request(app)
      .post('/api/v1/compress-pdf')
      .field('options', JSON.stringify({ level: 'high' }))
      .attach('files', MINIMAL_PDF, 'scan.pdf');

    expect(okResponse.status).toBe(200);
    expect(okResponse.headers['content-type']).toContain('application/pdf');
    expect(okResponse.headers['content-disposition']).toContain('scan-compressed.pdf');

    const badOptions = await request(app)
      .post('/api/v1/compress-pdf')
      .field('options', JSON.stringify({ level: 'extreme' }))
      .attach('files', MINIMAL_PDF, 'scan.pdf');

    expect(badOptions.status).toBe(400);
    expect(badOptions.body.error.code).toBe('INVALID_OPTIONS');
  });
});
