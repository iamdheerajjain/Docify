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
    config: loadEnv({ NODE_ENV: 'test', WEB_ORIGIN: 'http://localhost:5173' }),
    logger: createLogger('test'),
  });
}

describe('POST /api/v1/merge-pdf', () => {
  it('merges two valid PDFs and returns a PDF attachment', async () => {
    const app = buildTestApp();
    const response = await request(app)
      .post('/api/v1/merge-pdf')
      .attach('files', MINIMAL_PDF, 'first.pdf')
      .attach('files', MINIMAL_PDF, 'second.pdf');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/pdf');
    expect(response.headers['content-disposition']).toContain('merged.pdf');
    expect(response.headers['x-request-id']).toBeDefined();
    expect(response.body.length).toBeGreaterThan(0);
  });

  it('rejects a single PDF with NO_FILE', async () => {
    const app = buildTestApp();
    const response = await request(app)
      .post('/api/v1/merge-pdf')
      .attach('files', MINIMAL_PDF, 'only-one.pdf');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('NO_FILE');
  });

  it('rejects a non-PDF file masquerading as PDF with UNSUPPORTED_TYPE', async () => {
    const app = buildTestApp();
    const response = await request(app)
      .post('/api/v1/merge-pdf')
      .attach('files', MINIMAL_PDF, 'first.pdf')
      .attach('files', Buffer.from('not a pdf'), 'fake.pdf');

    expect(response.status).toBe(415);
    expect(response.body.error.code).toBe('UNSUPPORTED_TYPE');
  });
});
