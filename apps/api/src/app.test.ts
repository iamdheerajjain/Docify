import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import { loadEnv } from '@/config/env';
import { createMockEngines } from '@/shared/engines/mock/createMockEngines';
import { createLogger } from '@/shared/logger/logger';

function buildTestApp() {
  return createApp({
    engines: createMockEngines(),
    config: loadEnv({ NODE_ENV: 'test', WEB_ORIGIN: 'http://localhost:5173' }),
    logger: createLogger('test'),
  });
}

describe('health endpoint and core app middleware', () => {
  it('returns status ok with request id and exposed CORS headers', async () => {
    const app = buildTestApp();
    const response = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'http://localhost:5173');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
    expect(typeof response.headers['x-request-id']).toBe('string');
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(response.headers['access-control-expose-headers']).toContain('Content-Disposition');
    expect(response.headers['access-control-expose-headers']).toContain('X-Request-Id');
  });

  it('echoes a safe incoming X-Request-Id and returns structured 404 errors', async () => {
    const app = buildTestApp();
    const response = await request(app)
      .get('/api/v1/does-not-exist')
      .set('X-Request-Id', 'req-test-123');

    expect(response.status).toBe(404);
    expect(response.headers['x-request-id']).toBe('req-test-123');
    expect(response.body).toEqual({
      error: {
        code: 'INTERNAL',
        message: 'Route not found.',
        requestId: 'req-test-123',
      },
    });
  });
});
