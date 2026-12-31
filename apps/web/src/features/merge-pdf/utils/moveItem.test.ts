import { describe, expect, it } from 'vitest';

import { moveItem } from './moveItem';

describe('moveItem', () => {
  it('moves an item forward and backward without mutating input', () => {
    const original = ['a', 'b', 'c'] as const;
    expect(moveItem(original, 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(original, 2, 0)).toEqual(['c', 'a', 'b']);
    expect(original).toEqual(['a', 'b', 'c']);
  });

  it('returns the original array for out-of-range or identical indices', () => {
    const original = ['a', 'b'] as const;
    expect(moveItem(original, 1, 1)).toBe(original);
    expect(moveItem(original, -1, 0)).toBe(original);
    expect(moveItem(original, 0, 5)).toBe(original);
  });
});
