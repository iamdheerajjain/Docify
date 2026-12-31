import sharp from 'sharp';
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

describe('Phase 6 API endpoints', () => {
  it('POST /api/v1/split-pdf extracts ranges and rejects invalid options', async () => {
    const app = buildTestApp();

    const okResponse = await request(app)
      .post('/api/v1/split-pdf')
      .field('options', JSON.stringify({ mode: 'ranges', ranges: '1' }))
      .attach('files', MINIMAL_PDF, 'sample.pdf');

    expect(okResponse.status).toBe(200);
    expect(okResponse.headers['content-type']).toContain('application/pdf');
    expect(okResponse.headers['content-disposition']).toContain('split.pdf');

    const badOptionsResponse = await request(app)
      .post('/api/v1/split-pdf')
      .field('options', JSON.stringify({ mode: 'ranges', ranges: '' }))
      .attach('files', MINIMAL_PDF, 'sample.pdf');

    expect(badOptionsResponse.status).toBe(400);
    expect(badOptionsResponse.body.error.code).toBe('INVALID_OPTIONS');
  });

  it('POST /api/v1/to-pdf/jpg-to-pdf converts images and rejects wrong file type', async () => {
    const app = buildTestApp();
    const pngBuffer = await sharp({
      create: { width: 10, height: 10, channels: 3, background: { r: 255, g: 255, b: 255 } },
    })
      .png()
      .toBuffer();

    const okResponse = await request(app)
      .post('/api/v1/to-pdf/jpg-to-pdf')
      .field(
        'options',
        JSON.stringify({ pageSize: 'a4', orientation: 'portrait', margin: 'small' }),
      )
      .attach('files', pngBuffer, 'photo.png');

    expect(okResponse.status).toBe(200);
    expect(okResponse.headers['content-type']).toContain('application/pdf');
    expect(okResponse.headers['content-disposition']).toContain('images.pdf');

    const badTypeResponse = await request(app)
      .post('/api/v1/to-pdf/jpg-to-pdf')
      .attach('files', MINIMAL_PDF, 'wrong.pdf');

    expect(badTypeResponse.status).toBe(415);
    expect(badTypeResponse.body.error.code).toBe('UNSUPPORTED_TYPE');
  });

  it('POST /api/v1/from-pdf/pdf-to-jpg converts a PDF and rejects invalid dpi', async () => {
    const app = buildTestApp();

    const okResponse = await request(app)
      .post('/api/v1/from-pdf/pdf-to-jpg')
      .field('options', JSON.stringify({ dpi: 200 }))
      .attach('files', MINIMAL_PDF, 'doc.pdf');

    expect(okResponse.status).toBe(200);
    expect(okResponse.headers['content-type']).toContain('image/jpeg');
    expect(okResponse.headers['content-disposition']).toContain('page-1.jpg');

    const badOptionsResponse = await request(app)
      .post('/api/v1/from-pdf/pdf-to-jpg')
      .field('options', JSON.stringify({ dpi: 300 }))
      .attach('files', MINIMAL_PDF, 'doc.pdf');

    expect(badOptionsResponse.status).toBe(400);
    expect(badOptionsResponse.body.error.code).toBe('INVALID_OPTIONS');
  });
});
