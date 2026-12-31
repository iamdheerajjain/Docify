import { htmlToPdfOptionsSchema, type HtmlToPdfOptions } from '@repo/shared';
import { useCallback, useState } from 'react';

export interface UseHtmlToPdfOptionsResult {
  readonly pageSize: HtmlToPdfOptions['pageSize'];
  setPageSize(pageSize: HtmlToPdfOptions['pageSize']): void;
  buildOptions(): HtmlToPdfOptions;
}

export function useHtmlToPdfOptions(): UseHtmlToPdfOptionsResult {
  const [pageSize, setPageSizeState] = useState<HtmlToPdfOptions['pageSize']>('a4');

  const setPageSize = useCallback((nextPageSize: HtmlToPdfOptions['pageSize']): void => {
    setPageSizeState(nextPageSize);
  }, []);

  const buildOptions = useCallback((): HtmlToPdfOptions => {
    return htmlToPdfOptionsSchema.parse({ pageSize });
  }, [pageSize]);

  return { pageSize, setPageSize, buildOptions };
}
