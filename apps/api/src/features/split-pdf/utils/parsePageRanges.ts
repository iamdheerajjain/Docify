import { MAX_PAGE_RANGE_INPUT_LENGTH } from '@repo/shared';

import { AppError } from '@/shared/errors/AppError';

export interface ParsedPageRange {
  readonly start: number;
  readonly end: number;
}

export interface ParsedPageRangesResult {
  readonly ranges: readonly ParsedPageRange[];
  readonly normalized: string;
  readonly totalPages: number;
}

const SINGLE_OR_RANGE_PATTERN = /^(\d+)(?:\s*-\s*(\d+))?$/;

export function parsePageRanges(rawInput: string, maxPage: number): ParsedPageRangesResult {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_PAGE_RANGE_INPUT_LENGTH) {
    throw new AppError('INVALID_PAGE_RANGE');
  }

  const parts = trimmed.split(',');
  const ranges: ParsedPageRange[] = [];
  let totalPages = 0;

  for (const part of parts) {
    const token = part.trim();
    const match = SINGLE_OR_RANGE_PATTERN.exec(token);
    if (!match?.[1]) {
      throw new AppError('INVALID_PAGE_RANGE');
    }

    const start = Number.parseInt(match[1], 10);
    const end = match[2] ? Number.parseInt(match[2], 10) : start;

    if (
      !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(end) ||
      start < 1 ||
      end < start ||
      end > maxPage
    ) {
      throw new AppError('INVALID_PAGE_RANGE');
    }

    ranges.push({ start, end });
    totalPages += end - start + 1;
  }

  const normalized = ranges
    .map((range) => (range.start === range.end ? `${range.start}` : `${range.start}-${range.end}`))
    .join(',');

  return { ranges, normalized, totalPages };
}
