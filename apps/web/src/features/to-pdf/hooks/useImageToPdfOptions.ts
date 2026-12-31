import { imageToPdfOptionsSchema, type ImageToPdfOptions } from '@repo/shared';
import { useCallback, useState } from 'react';

export interface UseImageToPdfOptionsResult {
  readonly options: ImageToPdfOptions;
  setPageSize(pageSize: ImageToPdfOptions['pageSize']): void;
  setOrientation(orientation: ImageToPdfOptions['orientation']): void;
  setMargin(margin: ImageToPdfOptions['margin']): void;
  buildOptions(): ImageToPdfOptions;
}

export function useImageToPdfOptions(): UseImageToPdfOptionsResult {
  const [options, setOptions] = useState<ImageToPdfOptions>({
    pageSize: 'fit',
    orientation: 'auto',
    margin: 'none',
  });

  const setPageSize = useCallback((pageSize: ImageToPdfOptions['pageSize']): void => {
    setOptions((prev) => ({ ...prev, pageSize }));
  }, []);

  const setOrientation = useCallback((orientation: ImageToPdfOptions['orientation']): void => {
    setOptions((prev) => ({ ...prev, orientation }));
  }, []);

  const setMargin = useCallback((margin: ImageToPdfOptions['margin']): void => {
    setOptions((prev) => ({ ...prev, margin }));
  }, []);

  const buildOptions = useCallback((): ImageToPdfOptions => {
    return imageToPdfOptionsSchema.parse(options);
  }, [options]);

  return { options, setPageSize, setOrientation, setMargin, buildOptions };
}
