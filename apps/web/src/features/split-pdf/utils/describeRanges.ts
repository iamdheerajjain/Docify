import { MAX_PAGE_RANGE_INPUT_LENGTH } from '@repo/shared';

const RANGE_TOKEN_PATTERN = /^(\d+)(?:\s*-\s*(\d+))?$/;

export function validateRangeSyntax(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) {
    return 'Enter pages like 1-3, 5.';
  }
  if (trimmed.length > MAX_PAGE_RANGE_INPUT_LENGTH) {
    return 'Page range text is too long.';
  }

  for (const part of trimmed.split(',')) {
    const token = part.trim();
    const match = RANGE_TOKEN_PATTERN.exec(token);
    if (!match?.[1]) {
      return 'Enter pages like 1-3, 5.';
    }
    const start = Number.parseInt(match[1], 10);
    const end = match[2] ? Number.parseInt(match[2], 10) : start;
    if (start < 1 || end < start) {
      return 'Enter valid ascending page numbers starting at 1.';
    }
  }

  return null;
}

export function describeRanges(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) {
    return 'Enter page numbers or ranges separated by commas.';
  }

  if (validateRangeSyntax(trimmed) !== null) {
    return 'Enter pages like 1-3, 5.';
  }

  const total = trimmed.split(',').reduce((sum, part) => {
    const token = part.trim();
    const match = RANGE_TOKEN_PATTERN.exec(token);
    if (!match?.[1]) {
      return sum;
    }
    const start = Number.parseInt(match[1], 10);
    const end = match[2] ? Number.parseInt(match[2], 10) : start;
    return sum + (end - start + 1);
  }, 0);

  return total === 1
    ? 'Extracts 1 page into a single PDF.'
    : `Extracts ${total} pages into a single PDF.`;
}
