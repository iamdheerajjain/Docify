import { ERROR_DEFINITIONS, type ErrorCode } from '@repo/shared';

export interface AppErrorOptions {
  readonly message?: string;
  readonly cause?: unknown;
}

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly status: number;

  public constructor(code: ErrorCode, options?: AppErrorOptions) {
    const definition = ERROR_DEFINITIONS[code];
    super(
      options?.message ?? definition.message,
      options?.cause !== undefined ? { cause: options.cause } : undefined,
    );
    this.name = 'AppError';
    this.code = code;
    this.status = definition.status;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
