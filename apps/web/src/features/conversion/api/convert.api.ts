import { uploadFormData } from '@/lib/http';
import { getDownloadName } from '../utils/getDownloadName';

export interface ConvertFilesRequest {
  readonly path: string;
  readonly files: readonly File[];
  readonly options?: unknown;
  readonly fallbackFileName: string;
  readonly signal?: AbortSignal;
  readonly onUploadProgress?: (percent: number) => void;
}

export interface ConvertFilesResponse {
  readonly blob: Blob;
  readonly fileName: string;
  readonly sizeBytes: number;
}

export async function convertFiles(request: ConvertFilesRequest): Promise<ConvertFilesResponse> {
  const formData = new FormData();
  for (const file of request.files) {
    formData.append('files', file);
  }
  if (request.options !== undefined) {
    formData.append('options', JSON.stringify(request.options));
  }

  const response = await uploadFormData({
    path: request.path,
    formData,
    ...(request.signal ? { signal: request.signal } : {}),
    ...(request.onUploadProgress ? { onUploadProgress: request.onUploadProgress } : {}),
  });

  return {
    blob: response.blob,
    fileName: getDownloadName(response.contentDisposition, request.fallbackFileName),
    sizeBytes: response.blob.size,
  };
}
