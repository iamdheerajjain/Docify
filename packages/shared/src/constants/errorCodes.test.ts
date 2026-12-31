import { describe, expect, it } from 'vitest';

import { ERROR_CODES, ERROR_DEFINITIONS } from './errorCodes';

describe('errorCodes', () => {
  it('keeps ERROR_CODES in sync with ERROR_DEFINITIONS', () => {
    expect(ERROR_CODES).toHaveLength(17);
    expect([...ERROR_CODES].sort()).toEqual(Object.keys(ERROR_DEFINITIONS).sort());
  });

  it('has valid HTTP statuses and non-empty messages for all codes', () => {
    for (const code of ERROR_CODES) {
      const def = ERROR_DEFINITIONS[code];
      expect(def.status).toBeGreaterThanOrEqual(400);
      expect(def.status).toBeLessThan(600);
      expect(def.message.length).toBeGreaterThan(0);
    }
  });
});
