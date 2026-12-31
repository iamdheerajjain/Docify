import { compressPdfOptionsSchema, type CompressPdfOptions } from '@repo/shared';
import { useCallback, useState } from 'react';

export interface UseCompressionOptionsResult {
  readonly level: CompressPdfOptions['level'];
  setLevel(level: CompressPdfOptions['level']): void;
  buildOptions(): CompressPdfOptions;
}

export function useCompressionOptions(): UseCompressionOptionsResult {
  const [level, setLevelState] = useState<CompressPdfOptions['level']>('medium');

  const setLevel = useCallback((nextLevel: CompressPdfOptions['level']): void => {
    setLevelState(nextLevel);
  }, []);

  const buildOptions = useCallback((): CompressPdfOptions => {
    return compressPdfOptionsSchema.parse({ level });
  }, [level]);

  return { level, setLevel, buildOptions };
}
