import {
  SDKError,
  ServiceApiError,
  ServiceUsageError,
  type Asset,
  type PDFServices,
} from '@adobe/pdfservices-node-sdk';

import { AppError } from '@/shared/errors/AppError';

export function isRetryableAdobeError(error: unknown): boolean {
  if (error instanceof ServiceUsageError) {
    return false;
  }

  if (error instanceof ServiceApiError) {
    return error.statusCode >= 500 || error.statusCode === 0;
  }

  if (error instanceof SDKError) {
    return true;
  }

  if (error instanceof Error) {
    const code = 'code' in error ? String(error.code) : '';
    return code === 'ECONNRESET' || code === 'ETIMEDOUT' || code === 'ENOTFOUND';
  }

  return false;
}

export function mapAdobeError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ServiceUsageError) {
    return new AppError('QUOTA_EXCEEDED', { cause: error });
  }

  if (error instanceof ServiceApiError) {
    if (error.statusCode === 429) {
      return new AppError('QUOTA_EXCEEDED', { cause: error });
    }
    if (error.statusCode === 401 || error.statusCode === 403) {
      return new AppError('INTERNAL', { cause: error });
    }
    if (error.statusCode === 400 || error.statusCode === 422) {
      if (/encrypt|password/i.test(error.message) || /password/i.test(error.errorCode)) {
        return new AppError('PASSWORD_PROTECTED', { cause: error });
      }
      return new AppError('CORRUPT_FILE', { cause: error });
    }
    if (error.statusCode === 504) {
      return new AppError('TIMEOUT', { cause: error });
    }
    return new AppError('CONVERSION_FAILED', { cause: error });
  }

  if (error instanceof DOMException && error.name === 'AbortError') {
    return new AppError('TIMEOUT', { cause: error });
  }

  return new AppError('CONVERSION_FAILED', { cause: error });
}

export async function withAdobeRetry<T>(
  operation: () => Promise<T>,
  signal: AbortSignal,
): Promise<T> {
  if (signal.aborted) {
    throw new AppError('TIMEOUT');
  }

  try {
    return await operation();
  } catch (error) {
    if (signal.aborted) {
      throw new AppError('TIMEOUT', { cause: error });
    }
    if (!isRetryableAdobeError(error)) {
      throw mapAdobeError(error);
    }
  }

  if (signal.aborted) {
    throw new AppError('TIMEOUT');
  }

  try {
    return await operation();
  } catch (error) {
    throw mapAdobeError(error);
  }
}

export async function safeDeleteAsset(
  pdfServices: PDFServices,
  asset: Asset | null,
): Promise<void> {
  if (!asset) {
    return;
  }
  try {
    await pdfServices.deleteAsset({ asset });
  } catch {
    // Best-effort remote cleanup must not mask the conversion result or error.
  }
}
