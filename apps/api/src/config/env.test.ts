import { describe, expect, it } from 'vitest';

import { loadEnv } from './env';

describe('loadEnv', () => {
  it('defaults to mock mode without Adobe credentials', () => {
    const config = loadEnv({});
    expect(config.PORT).toBe(3000);
    expect(config.ENGINE_MODE).toBe('mock');
    expect(config.NODE_ENV).toBe('development');
    expect(config.WEB_ORIGIN).toBe('http://localhost:5173');
  });

  it('requires Adobe credentials when ENGINE_MODE is live', () => {
    expect(() => loadEnv({ ENGINE_MODE: 'live' })).toThrow(/PDF_SERVICES_CLIENT_ID/);
    expect(() =>
      loadEnv({
        ENGINE_MODE: 'live',
        PDF_SERVICES_CLIENT_ID: 'client-id',
      }),
    ).toThrow(/PDF_SERVICES_CLIENT_SECRET/);

    const live = loadEnv({
      ENGINE_MODE: 'live',
      PDF_SERVICES_CLIENT_ID: 'client-id',
      PDF_SERVICES_CLIENT_SECRET: 'client-secret',
    });
    expect(live.ENGINE_MODE).toBe('live');
  });
});
