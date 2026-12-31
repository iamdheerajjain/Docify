import { splitPdfOptionsSchema, type SplitPdfOptions } from '@repo/shared';
import { useCallback, useState } from 'react';

import { validateRangeSyntax } from '../utils/describeRanges';

export interface UseSplitOptionsResult {
  readonly mode: SplitPdfOptions['mode'];
  readonly ranges: string;
  readonly rangeError: string | null;
  setMode(mode: SplitPdfOptions['mode']): void;
  setRanges(ranges: string): void;
  buildOptions(): SplitPdfOptions | null;
}

export function useSplitOptions(): UseSplitOptionsResult {
  const [mode, setModeState] = useState<SplitPdfOptions['mode']>('ranges');
  const [ranges, setRangesState] = useState('');
  const [touched, setTouched] = useState(false);

  const setMode = useCallback((nextMode: SplitPdfOptions['mode']): void => {
    setModeState(nextMode);
  }, []);

  const setRanges = useCallback((value: string): void => {
    setTouched(true);
    setRangesState(value);
  }, []);

  const rawError = mode === 'ranges' ? validateRangeSyntax(ranges) : null;
  const rangeError = touched ? rawError : null;

  const buildOptions = useCallback((): SplitPdfOptions | null => {
    if (mode === 'all') {
      const parsed = splitPdfOptionsSchema.safeParse({ mode: 'all' });
      return parsed.success ? parsed.data : null;
    }

    setTouched(true);
    if (validateRangeSyntax(ranges) !== null) {
      return null;
    }

    const parsed = splitPdfOptionsSchema.safeParse({ mode: 'ranges', ranges: ranges.trim() });
    return parsed.success ? parsed.data : null;
  }, [mode, ranges]);

  return { mode, ranges, rangeError, setMode, setRanges, buildOptions };
}
