import { describe, expect, it } from 'vitest';

import { loadEnv } from './env';

describe('loadEnv', () => {
  it('defaults VITE_API_BASE_URL when unset', () => {
    expect(loadEnv({})).toEqual({
      apiBaseUrl: 'http://localhost:3000/api/v1',
    });
  });

  it('defaults VITE_API_BASE_URL when empty string', () => {
    expect(loadEnv({ VITE_API_BASE_URL: '' })).toEqual({
      apiBaseUrl: 'http://localhost:3000/api/v1',
    });
  });

  it('accepts a valid VITE_API_BASE_URL', () => {
    expect(loadEnv({ VITE_API_BASE_URL: 'https://api.docify.app/api/v1' })).toEqual({
      apiBaseUrl: 'https://api.docify.app/api/v1',
    });
  });

  it('throws on an invalid VITE_API_BASE_URL', () => {
    expect(() => loadEnv({ VITE_API_BASE_URL: 'not-a-url' })).toThrow(
      /Invalid environment configuration: VITE_API_BASE_URL/,
    );
  });
});
