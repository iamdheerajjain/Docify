import type { PdfInspectionResult } from '@repo/shared';

import { env } from '@/config/env';

const inspectCache = new WeakMap<File, Promise<PdfInspectionResult>>();

export function inspectPdfFile(file: File): Promise<PdfInspectionResult> {
  const cached = inspectCache.get(file);
  if (cached) {
    return cached;
  }
  const promise = (async () => {
    const formData = new FormData();
    formData.append('files', file);
    const response = await fetch(`${env.apiBaseUrl}/tools/inspect-pdf`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      inspectCache.delete(file);
      throw new Error('Could not load page previews.');
    }
    return (await response.json()) as PdfInspectionResult;
  })();
  inspectCache.set(file, promise);
  return promise;
}

export async function fetchPdfPagePreview(
  file: File,
  page: number,
  dpi: 72 | 96 | 120 = 72,
): Promise<Blob | null> {
  const formData = new FormData();
  formData.append('files', file);
  formData.append('options', JSON.stringify({ page, dpi }));
  const response = await fetch(`${env.apiBaseUrl}/tools/pdf-page-preview`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    return null;
  }
  return response.blob();
}

export async function convertSingleToolFile(
  slug: string,
  file: File,
  options?: unknown,
): Promise<Uint8Array> {
  const formData = new FormData();
  formData.append('files', file);
  if (options !== undefined) {
    formData.append('options', JSON.stringify(options));
  }
  const response = await fetch(`${env.apiBaseUrl}/tools/${slug}`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? `Failed on ${file.name}.`);
  }
  return new Uint8Array(await response.arrayBuffer());
}
