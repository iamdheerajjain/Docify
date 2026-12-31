import { pdfExportOptionsSchema, type PdfExportOptions } from '@repo/shared';
import { useCallback, useState } from 'react';

export interface UseExportOptionsResult {
  readonly ocrLocale: PdfExportOptions['ocrLocale'];
  setOcrLocale(locale: PdfExportOptions['ocrLocale']): void;
  buildOptions(): PdfExportOptions;
}

export function useExportOptions(): UseExportOptionsResult {
  const [ocrLocale, setOcrLocaleState] = useState<PdfExportOptions['ocrLocale']>('en-US');

  const setOcrLocale = useCallback((locale: PdfExportOptions['ocrLocale']): void => {
    setOcrLocaleState(locale);
  }, []);

  const buildOptions = useCallback((): PdfExportOptions => {
    return pdfExportOptionsSchema.parse({ ocrLocale });
  }, [ocrLocale]);

  return { ocrLocale, setOcrLocale, buildOptions };
}
