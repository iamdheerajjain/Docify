import { execFile } from 'node:child_process';
import { JOB_TIMEOUT_MS } from '@repo/shared';

import { AppError } from '../errors/AppError';

export interface RunBinaryOptions {
  readonly signal?: AbortSignal;
  readonly cwd?: string;
  readonly timeoutMs?: number;
  readonly maxBuffer?: number;
  readonly allowedExitCodes?: readonly number[];
}

export interface RunBinaryResult {
  readonly stdout: string;
  readonly stderr: string;
  readonly exitCode: number;
}

const DEFAULT_MAX_BUFFER_BYTES = 1024 * 1024;

function getNumericExitCode(error: NodeJS.ErrnoException): number | null {
  if (typeof error.code === 'number') {
    return error.code;
  }
  return null;
}

export function runBinary(
  command: string,
  args: readonly string[],
  options: RunBinaryOptions = {},
): Promise<RunBinaryResult> {
  const timeoutMs = options.timeoutMs ?? JOB_TIMEOUT_MS;
  const maxBuffer = options.maxBuffer ?? DEFAULT_MAX_BUFFER_BYTES;
  const allowedExitCodes = new Set(options.allowedExitCodes ?? [0]);

  return new Promise<RunBinaryResult>((resolve, reject) => {
    execFile(
      command,
      [...args],
      {
        cwd: options.cwd,
        timeout: timeoutMs,
        maxBuffer,
        signal: options.signal,
        windowsHide: true,
        encoding: 'utf8',
        shell: false,
      },
      (error, stdout, stderr) => {
        if (!error) {
          resolve({ stdout, stderr, exitCode: 0 });
          return;
        }

        const errnoError = error as NodeJS.ErrnoException & { killed?: boolean };
        if (errnoError.killed || errnoError.name === 'AbortError') {
          reject(new AppError('TIMEOUT', { cause: error }));
          return;
        }

        const exitCode = getNumericExitCode(errnoError);
        if (exitCode !== null && allowedExitCodes.has(exitCode)) {
          resolve({ stdout, stderr, exitCode });
          return;
        }

        reject(new AppError('CONVERSION_FAILED', { cause: error }));
      },
    );
  });
}
