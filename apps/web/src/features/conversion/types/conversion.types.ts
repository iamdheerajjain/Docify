import type { ApiError } from '@/lib/http';

export interface SelectedFileItem {
  readonly id: string;
  readonly file: File;
}

export interface ConversionResultData {
  readonly blob: Blob;
  readonly fileName: string;
  readonly sizeBytes: number;
}

export type ConversionJobState =
  | { readonly status: 'idle' }
  | { readonly status: 'selected' }
  | { readonly status: 'uploading'; readonly percent: number }
  | { readonly status: 'converting' }
  | { readonly status: 'done'; readonly result: ConversionResultData }
  | { readonly status: 'error'; readonly error: ApiError };
