import { ERROR_DEFINITIONS, type ApiErrorBody, type ErrorCode } from '@repo/shared';

import { env } from '@/config/env';

export class ApiError extends Error {
  public readonly code: ErrorCode;
  public readonly status: number;
  public readonly requestId?: string;

  public constructor(code: ErrorCode, status: number, message?: string, requestId?: string) {
    super(message ?? ERROR_DEFINITIONS[code].message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    if (requestId !== undefined) {
      this.requestId = requestId;
    }
  }
}

function buildUrl(path: string): string {
  const base = env.apiBaseUrl.endsWith('/') ? env.apiBaseUrl.slice(0, -1) : env.apiBaseUrl;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && Object.hasOwn(ERROR_DEFINITIONS, value);
}

export function parseApiErrorPayload(payload: unknown, status: number): ApiError {
  if (payload && typeof payload === 'object' && 'error' in payload) {
    const error = (payload as ApiErrorBody).error;
    if (error && typeof error === 'object') {
      const code = isErrorCode(error.code) ? error.code : 'INTERNAL';
      const message =
        typeof error.message === 'string' && error.message.length > 0
          ? error.message
          : ERROR_DEFINITIONS[code].message;
      const requestId = typeof error.requestId === 'string' ? error.requestId : undefined;
      return new ApiError(code, status, message, requestId);
    }
  }

  return new ApiError('INTERNAL', status);
}

export async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(buildUrl(path), {
    method: 'GET',
    ...(signal ? { signal } : {}),
  });

  if (!response.ok) {
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    throw parseApiErrorPayload(payload, response.status);
  }

  return (await response.json()) as T;
}

export interface UploadRequestOptions {
  readonly path: string;
  readonly formData: FormData;
  readonly signal?: AbortSignal;
  readonly onUploadProgress?: (percent: number) => void;
}

export interface UploadResponse {
  readonly blob: Blob;
  readonly contentDisposition: string | null;
  readonly requestId: string | null;
}

async function parseBlobError(blob: Blob, status: number): Promise<ApiError> {
  try {
    const text = await blob.text();
    const parsed: unknown = JSON.parse(text);
    return parseApiErrorPayload(parsed, status);
  } catch {
    return new ApiError('CONVERSION_FAILED', status);
  }
}

export function uploadFormData(options: UploadRequestOptions): Promise<UploadResponse> {
  return new Promise<UploadResponse>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', buildUrl(options.path));
    xhr.responseType = 'blob';

    const onAbort = (): void => {
      xhr.abort();
    };

    const cleanup = (): void => {
      options.signal?.removeEventListener('abort', onAbort);
    };

    if (options.signal?.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }

    options.signal?.addEventListener('abort', onAbort, { once: true });

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && event.total > 0) {
        const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
        options.onUploadProgress?.(percent);
      }
    });

    xhr.addEventListener('load', () => {
      cleanup();
      const responseBlob = xhr.response instanceof Blob ? xhr.response : new Blob();
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({
          blob: responseBlob,
          contentDisposition: xhr.getResponseHeader('Content-Disposition'),
          requestId: xhr.getResponseHeader('X-Request-Id'),
        });
        return;
      }
      void parseBlobError(responseBlob, xhr.status).then(reject);
    });

    xhr.addEventListener('error', () => {
      cleanup();
      reject(new ApiError('CONVERSION_FAILED', 0));
    });

    xhr.addEventListener('abort', () => {
      cleanup();
      reject(new DOMException('Request aborted', 'AbortError'));
    });

    xhr.send(options.formData);
  });
}
