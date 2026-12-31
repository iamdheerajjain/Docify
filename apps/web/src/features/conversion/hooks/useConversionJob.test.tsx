import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/http';
import * as convertApi from '../api/convert.api';
import { useConversionJob } from './useConversionJob';

function createWrapper() {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: 0 } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

describe('useConversionJob', () => {
  it('transitions idle -> selected -> uploading -> converting -> done -> reset', async () => {
    const mockBlob = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
    let resolveRequest: ((value: convertApi.ConvertFilesResponse) => void) | null = null;
    let progressCallback: ((percent: number) => void) | undefined;

    vi.spyOn(convertApi, 'convertFiles').mockImplementation(async (request) => {
      progressCallback = request.onUploadProgress;
      return new Promise((resolve) => {
        resolveRequest = resolve;
      });
    });

    const { result, rerender } = renderHook(
      ({ hasFiles }: { hasFiles: boolean }) => useConversionJob(hasFiles),
      { initialProps: { hasFiles: false }, wrapper: createWrapper() },
    );

    expect(result.current.state).toEqual({ status: 'idle' });

    rerender({ hasFiles: true });
    expect(result.current.state).toEqual({ status: 'selected' });

    act(() => {
      result.current.start({
        path: '/merge-pdf',
        files: [new File(['%PDF'], 'a.pdf', { type: 'application/pdf' })],
        fallbackFileName: 'merged.pdf',
      });
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('uploading');
    });

    act(() => {
      progressCallback?.(50);
    });
    expect(result.current.state).toEqual({ status: 'uploading', percent: 50 });

    act(() => {
      progressCallback?.(100);
    });
    expect(result.current.state).toEqual({ status: 'converting' });

    act(() => {
      resolveRequest?.({ blob: mockBlob, fileName: 'merged.pdf', sizeBytes: mockBlob.size });
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('done');
    });

    act(() => {
      result.current.reset();
    });
    expect(result.current.state).toEqual({ status: 'selected' });
  });

  it('transitions to error on ApiError', async () => {
    vi.spyOn(convertApi, 'convertFiles').mockRejectedValueOnce(
      new ApiError('PASSWORD_PROTECTED', 422),
    );

    const { result } = renderHook(() => useConversionJob(true), { wrapper: createWrapper() });

    act(() => {
      result.current.start({
        path: '/merge-pdf',
        files: [new File(['%PDF'], 'locked.pdf', { type: 'application/pdf' })],
        fallbackFileName: 'merged.pdf',
      });
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('error');
    });
    if (result.current.state.status === 'error') {
      expect(result.current.state.error.code).toBe('PASSWORD_PROTECTED');
    }
  });
});
