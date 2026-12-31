import { pdfToJpgOptionsSchema, type PdfToJpgOptions } from '@repo/shared';
import { useCallback, useState } from 'react';

export interface UsePdfToJpgOptionsResult {
  readonly dpi: PdfToJpgOptions['dpi'];
  setDpi(dpi: PdfToJpgOptions['dpi']): void;
  buildOptions(): PdfToJpgOptions;
}

export function usePdfToJpgOptions(): UsePdfToJpgOptionsResult {
  const [dpi, setDpiState] = useState<PdfToJpgOptions['dpi']>(150);

  const setDpi = useCallback((nextDpi: PdfToJpgOptions['dpi']): void => {
    setDpiState(nextDpi);
  }, []);

  const buildOptions = useCallback((): PdfToJpgOptions => {
    return pdfToJpgOptionsSchema.parse({ dpi });
  }, [dpi]);

  return { dpi, setDpi, buildOptions };
}
