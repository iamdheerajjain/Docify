import { useMutation } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError } from '@/lib/http';
import { convertFiles, type ConvertFilesResponse } from '../api/convert.api';
import type { ConversionJobState } from '../types/conversion.types';

export interface StartConversionInput {
  readonly path: string;
  readonly files: readonly File[];
  readonly options?: unknown;
  readonly fallbackFileName: string;
}

export interface UseConversionJobResult {
  readonly state: ConversionJobState;
  start(input: StartConversionInput): void;
  cancel(): void;
  reset(): void;
}

export function useConversionJob(hasSelectedFiles: boolean): UseConversionJobResult {
  const [phase, setPhase] = useState<
    | { readonly status: 'idle' }
    | { readonly status: 'uploading'; readonly percent: number }
    | { readonly status: 'converting' }
    | { readonly status: 'done'; readonly result: ConvertFilesResponse }
    | { readonly status: 'error'; readonly error: ApiError }
  >({ status: 'idle' });

  const abortRef = useRef<AbortController | null>(null);

  const mutation = useMutation({
    retry: 0,
    mutationFn: async (input: StartConversionInput): Promise<ConvertFilesResponse> => {
      const controller = new AbortController();
      abortRef.current = controller;
      setPhase({ status: 'uploading', percent: 0 });

      return convertFiles({
        path: input.path,
        files: input.files,
        fallbackFileName: input.fallbackFileName,
        ...(input.options !== undefined ? { options: input.options } : {}),
        signal: controller.signal,
        onUploadProgress: (percent) => {
          if (percent >= 100) {
            setPhase({ status: 'converting' });
          } else {
            setPhase({ status: 'uploading', percent });
          }
        },
      });
    },
    onSuccess: (result) => {
      abortRef.current = null;
      setPhase({ status: 'done', result });
    },
    onError: (error) => {
      abortRef.current = null;
      if (error instanceof DOMException && error.name === 'AbortError') {
        setPhase({ status: 'idle' });
        return;
      }
      const apiError = error instanceof ApiError ? error : new ApiError('CONVERSION_FAILED', 0);
      setPhase({ status: 'error', error: apiError });
    },
  });

  const isRunning = phase.status === 'uploading' || phase.status === 'converting';

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent): void => {
      event.preventDefault();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isRunning]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const start = useCallback(
    (input: StartConversionInput): void => {
      mutation.mutate(input);
    },
    [mutation],
  );

  const cancel = useCallback((): void => {
    abortRef.current?.abort();
    abortRef.current = null;
    setPhase({ status: 'idle' });
  }, []);

  const reset = useCallback((): void => {
    abortRef.current?.abort();
    abortRef.current = null;
    mutation.reset();
    setPhase({ status: 'idle' });
  }, [mutation]);

  const state: ConversionJobState =
    phase.status === 'idle'
      ? hasSelectedFiles
        ? { status: 'selected' }
        : { status: 'idle' }
      : phase;

  return { state, start, cancel, reset };
}
