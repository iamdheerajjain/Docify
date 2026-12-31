import { ERROR_DEFINITIONS } from '@repo/shared';
import { describe, expect, it } from 'vitest';

import { parseApiErrorPayload } from './http';

describe('parseApiErrorPayload', () => {
  it('parses a valid API error payload', () => {
    const error = parseApiErrorPayload(
      {
        error: {
          code: 'FILE_TOO_LARGE',
          message: 'Too big.',
          requestId: 'req-123',
        },
      },
      413,
    );

    expect(error.code).toBe('FILE_TOO_LARGE');
    expect(error.status).toBe(413);
    expect(error.message).toBe('Too big.');
    expect(error.requestId).toBe('req-123');
  });

  it('falls back to INTERNAL code and default message for unknown error code', () => {
    const error = parseApiErrorPayload(
      {
        error: {
          code: 'UNKNOWN_CODE',
          message: '',
        },
      },
      500,
    );

    expect(error.code).toBe('INTERNAL');
    expect(error.message).toBe(ERROR_DEFINITIONS.INTERNAL.message);
    expect(error.requestId).toBeUndefined();
  });

  it('returns INTERNAL error for malformed payloads', () => {
    expect(parseApiErrorPayload(null, 502).code).toBe('INTERNAL');
    expect(parseApiErrorPayload({ error: 'oops' }, 502).code).toBe('INTERNAL');
    expect(parseApiErrorPayload({ error: { code: 123 } }, 502).code).toBe('INTERNAL');
  });
});
