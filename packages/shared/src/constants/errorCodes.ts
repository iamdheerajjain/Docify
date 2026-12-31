export interface ErrorDefinition {
  readonly status: number;
  readonly message: string;
}

export const ERROR_DEFINITIONS = {
  NO_FILE: {
    status: 400,
    message: 'Choose a file to continue.',
  },
  UNSUPPORTED_TYPE: {
    status: 415,
    message: 'This file type is not supported here.',
  },
  FILE_TOO_LARGE: {
    status: 413,
    message: 'The file is larger than 25 MB.',
  },
  TOO_MANY_FILES: {
    status: 400,
    message: 'Choose no more than 20 files.',
  },
  TOO_MANY_PAGES: {
    status: 400,
    message: 'This PDF has too many pages for this tool.',
  },
  INVALID_OPTIONS: {
    status: 400,
    message: 'Check the options and try again.',
  },
  INVALID_PAGE_RANGE: {
    status: 400,
    message: 'Enter pages like 1-3, 5.',
  },
  PASSWORD_PROTECTED: {
    status: 422,
    message: 'This file is password protected. Remove the password and try again.',
  },
  WRONG_PASSWORD: {
    status: 422,
    message: 'The password is incorrect. Check it and try again.',
  },
  NO_IMAGES_FOUND: {
    status: 422,
    message: 'No embedded images were found in this PDF.',
  },
  CORRUPT_FILE: {
    status: 422,
    message: 'This file could not be read. It may be damaged.',
  },
  QUOTA_EXCEEDED: {
    status: 429,
    message: 'The monthly conversion limit is used up. Try again next month.',
  },
  RATE_LIMITED: {
    status: 429,
    message: 'Too many requests. Wait a few minutes.',
  },
  SERVER_BUSY: {
    status: 503,
    message: 'Another file is being converted. Try again shortly.',
  },
  TIMEOUT: {
    status: 504,
    message: 'The conversion took too long. Try a smaller file.',
  },
  CONVERSION_FAILED: {
    status: 502,
    message: 'The conversion failed. Try again.',
  },
  INTERNAL: {
    status: 500,
    message: 'Something went wrong on the server.',
  },
} as const satisfies Record<string, ErrorDefinition>;

export type ErrorCode = keyof typeof ERROR_DEFINITIONS;

export const ERROR_CODES = [
  'NO_FILE',
  'UNSUPPORTED_TYPE',
  'FILE_TOO_LARGE',
  'TOO_MANY_FILES',
  'TOO_MANY_PAGES',
  'INVALID_OPTIONS',
  'INVALID_PAGE_RANGE',
  'PASSWORD_PROTECTED',
  'WRONG_PASSWORD',
  'NO_IMAGES_FOUND',
  'CORRUPT_FILE',
  'QUOTA_EXCEEDED',
  'RATE_LIMITED',
  'SERVER_BUSY',
  'TIMEOUT',
  'CONVERSION_FAILED',
  'INTERNAL',
] as const satisfies readonly ErrorCode[];
