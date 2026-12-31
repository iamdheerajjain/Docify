import { pdfToJpgOptionsSchema, type PdfImageFormat, type PdfToJpgOptions } from '@repo/shared';
import { useCallback, useState } from 'react';

export interface UsePdfToJpgOptionsResult {
  readonly dpi: PdfToJpgOptions['dpi'];
  readonly format: PdfImageFormat;
  setDpi(dpi: PdfToJpgOptions['dpi']): void;
  setFormat(format: PdfImageFormat): void;
  buildOptions(): PdfToJpgOptions;
}

export function usePdfToJpgOptions(): UsePdfToJpgOptionsResult {
  const [dpi, setDpiState] = useState<PdfToJpgOptions['dpi']>(150);
  const [format, setFormatState] = useState<PdfImageFormat>('jpg');

  const setDpi = useCallback((nextDpi: PdfToJpgOptions['dpi']): void => {
    setDpiState(nextDpi);
  }, []);

  const setFormat = useCallback((nextFormat: PdfImageFormat): void => {
    setFormatState(nextFormat);
  }, []);

  const buildOptions = useCallback((): PdfToJpgOptions => {
    return pdfToJpgOptionsSchema.parse({ dpi, format });
  }, [dpi, format]);

  return { dpi, format, setDpi, setFormat, buildOptions };
}
