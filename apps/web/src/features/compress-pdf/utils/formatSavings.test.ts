import { describe, expect, it } from 'vitest';

import { formatSavings } from './formatSavings';

describe('formatSavings', () => {
  it('reports savings when the compressed file is smaller', () => {
    const result = formatSavings(1000, 400);
    expect(result.isSmaller).toBe(true);
    expect(result.message).toContain('60% smaller');
  });

  it('says plainly when the compressed file is not smaller', () => {
    const equal = formatSavings(1000, 1000);
    expect(equal.isSmaller).toBe(false);
    expect(equal.message).toBe('The compressed file is not smaller than the original.');

    const larger = formatSavings(1000, 1200);
    expect(larger.isSmaller).toBe(false);
    expect(larger.message).toBe('The compressed file is not smaller than the original.');
  });
});
