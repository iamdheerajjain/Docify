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

describe('Phase 9 API endpoint (mock mode)', () => {
  it('POST /api/v1/from-pdf/pdf-to-pdfa converts a valid PDF and rejects wrong file type', async () => {
    const app = buildTestApp();

    const okResponse = await request(app)
      .post('/api/v1/from-pdf/pdf-to-pdfa')
      .attach('files', MINIMAL_PDF, 'archive.pdf');

    expect(okResponse.status).toBe(200);
    expect(okResponse.headers['content-type']).toContain('application/pdf');
    expect(okResponse.headers['content-disposition']).toContain('archive-pdfa.pdf');

    const badType = await request(app)
      .post('/api/v1/from-pdf/pdf-to-pdfa')
      .attach('files', Buffer.from('not a pdf'), 'fake.pdf');

    expect(badType.status).toBe(415);
    expect(badType.body.error.code).toBe('UNSUPPORTED_TYPE');
  });
});
