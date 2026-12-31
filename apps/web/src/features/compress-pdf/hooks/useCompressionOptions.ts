import { compressPdfOptionsSchema, type CompressPdfOptions } from '@repo/shared';
import { useCallback, useState } from 'react';

export interface UseCompressionOptionsResult {
  readonly level: CompressPdfOptions['level'];
  readonly engine: CompressPdfOptions['engine'];
  setLevel(level: CompressPdfOptions['level']): void;
  setEngine(engine: CompressPdfOptions['engine']): void;
  buildOptions(): CompressPdfOptions;
}

export function useCompressionOptions(): UseCompressionOptionsResult {
  const [level, setLevelState] = useState<CompressPdfOptions['level']>('medium');
  const [engine, setEngineState] = useState<CompressPdfOptions['engine']>('local');

  const setLevel = useCallback((nextLevel: CompressPdfOptions['level']): void => {
    setLevelState(nextLevel);
  }, []);

  const setEngine = useCallback((nextEngine: CompressPdfOptions['engine']): void => {
    setEngineState(nextEngine);
  }, []);

  const buildOptions = useCallback((): CompressPdfOptions => {
    return compressPdfOptionsSchema.parse({ level, engine });
  }, [level, engine]);

  return { level, engine, setLevel, setEngine, buildOptions };
}
