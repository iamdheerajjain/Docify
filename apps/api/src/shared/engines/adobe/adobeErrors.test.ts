import { SDKError, ServiceApiError, ServiceUsageError } from '@adobe/pdfservices-node-sdk';
import { describe, expect, it, vi } from 'vitest';

import { AppError } from '@/shared/errors/AppError';
import { isRetryableAdobeError, mapAdobeError, withAdobeRetry } from './adobeErrors';

describe('adobeErrors', () => {
  it('maps ServiceUsageError to QUOTA_EXCEEDED and never retries it', async () => {
    const usageError = new ServiceUsageError('Quota exceeded', 'req-1', 429, 'TOO_MANY_REQUESTS');
    expect(isRetryableAdobeError(usageError)).toBe(false);
    expect(mapAdobeError(usageError).code).toBe('QUOTA_EXCEEDED');

    const op = vi.fn().mockRejectedValue(usageError);
    await expect(withAdobeRetry(op, new AbortController().signal)).rejects.toMatchObject<
      Partial<AppError>
    >({ code: 'QUOTA_EXCEEDED' });
    expect(op).toHaveBeenCalledTimes(1);
  });

  it('does not retry 4xx input errors', async () => {
    const apiError = new ServiceApiError('Invalid document', 'req-2', 400, 'INVALID_INPUT');
    expect(isRetryableAdobeError(apiError)).toBe(false);
    expect(mapAdobeError(apiError).code).toBe('CORRUPT_FILE');

    const op = vi.fn().mockRejectedValue(apiError);
    await expect(withAdobeRetry(op, new AbortController().signal)).rejects.toMatchObject<
      Partial<AppError>
    >({ code: 'CORRUPT_FILE' });
    expect(op).toHaveBeenCalledTimes(1);
  });

  it('retries once on 5xx errors and succeeds on second attempt', async () => {
    const serverError = new ServiceApiError('Unavailable', 'req-3', 503, 'INTERNAL');
    const op = vi.fn().mockRejectedValueOnce(serverError).mockResolvedValueOnce('ok');

    const result = await withAdobeRetry(op, new AbortController().signal);
    expect(result).toBe('ok');
    expect(op).toHaveBeenCalledTimes(2);
  });

  it('retries once on SDKError and maps final failure to CONVERSION_FAILED', async () => {
    const sdkError = new SDKError('Network reset');
    const op = vi.fn().mockRejectedValue(sdkError);

    await expect(withAdobeRetry(op, new AbortController().signal)).rejects.toMatchObject<
      Partial<AppError>
    >({ code: 'CONVERSION_FAILED' });
    expect(op).toHaveBeenCalledTimes(2);
  });
});
