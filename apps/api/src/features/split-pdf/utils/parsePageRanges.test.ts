import { describe, expect, it } from 'vitest';

import { AppError } from '@/shared/errors/AppError';
import { parsePageRanges } from './parsePageRanges';

function expectInvalidRange(input: string, maxPage: number): void {
  try {
    parsePageRanges(input, maxPage);
    throw new Error(`Expected INVALID_PAGE_RANGE for "${input}"`);
  } catch (error) {
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).code).toBe('INVALID_PAGE_RANGE');
  }
}

describe('parsePageRanges', () => {
  it('parses single pages and ranges', () => {
    const result = parsePageRanges('1-3, 5, 7-8', 10);
    expect(result.normalized).toBe('1-3,5,7-8');
    expect(result.totalPages).toBe(6);
    expect(result.ranges).toEqual([
      { start: 1, end: 3 },
      { start: 5, end: 5 },
      { start: 7, end: 8 },
    ]);
  });

  it('collapses equal start and end ranges', () => {
    const result = parsePageRanges('2-2, 4', 5);
    expect(result.normalized).toBe('2,4');
    expect(result.totalPages).toBe(2);
  });

  it('rejects empty, zero, reversed, out-of-bounds, and malformed input', () => {
    expectInvalidRange('', 5);
    expectInvalidRange('   ', 5);
    expectInvalidRange('0', 5);
    expectInvalidRange('0-2', 5);
    expectInvalidRange('4-2', 5);
    expectInvalidRange('1-6', 5);
    expectInvalidRange('abc', 5);
    expectInvalidRange('1,,2', 5);
    expectInvalidRange('1-', 5);
    expectInvalidRange('-2', 5);
  });

  it('rejects input over 200 characters', () => {
    const longInput = Array.from({ length: 120 }, () => '1').join(',');
    expectInvalidRange(longInput, 5);
  });
});
