import { describe, expect, it } from 'vitest';

import { AppError } from '../errors/AppError';
import { runBinary } from './runBinary';

describe('runBinary', () => {
  it('captures stdout and exit code 0 on success', async () => {
    const result = await runBinary(process.execPath, ['-e', 'process.stdout.write("hello")']);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toBe('hello');
  });

  it('treats exit codes in allowedExitCodes as success', async () => {
    const result = await runBinary(process.execPath, ['-e', 'process.exit(3)'], {
      allowedExitCodes: [0, 3],
    });
    expect(result.exitCode).toBe(3);
  });

  it('maps disallowed non-zero exit codes to CONVERSION_FAILED', async () => {
    await expect(runBinary(process.execPath, ['-e', 'process.exit(1)'])).rejects.toMatchObject({
      code: 'CONVERSION_FAILED',
    });
  });

  it('maps timeouts to TIMEOUT', async () => {
    const error = await runBinary(process.execPath, ['-e', 'setTimeout(() => {}, 5000)'], {
      timeoutMs: 100,
    }).catch((err: unknown) => err);

    expect(error).toBeInstanceOf(AppError);
    if (error instanceof AppError) {
      expect(error.code).toBe('TIMEOUT');
    }
  });
});
