import { describe, expect, it } from 'vitest';

import { describeRanges, validateRangeSyntax } from './describeRanges';

describe('describeRanges', () => {
  it('describes empty input with guidance', () => {
    expect(describeRanges('')).toBe('Enter page numbers or ranges separated by commas.');
  });

  it('describes a single page and multiple pages', () => {
    expect(describeRanges('2')).toBe('Extracts 1 page into a single PDF.');
    expect(describeRanges('1-3, 5')).toBe('Extracts 4 pages into a single PDF.');
  });

  it('returns validation errors for malformed ranges', () => {
    expect(validateRangeSyntax('')).toBe('Enter pages like 1-3, 5.');
    expect(validateRangeSyntax('abc')).toBe('Enter pages like 1-3, 5.');
    expect(validateRangeSyntax('0-2')).toBe('Enter valid ascending page numbers starting at 1.');
    expect(validateRangeSyntax('4-2')).toBe('Enter valid ascending page numbers starting at 1.');
    expect(validateRangeSyntax('1-3, 5')).toBeNull();
  });
});
