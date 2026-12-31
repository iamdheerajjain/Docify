import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.url().default('http://localhost:3000/api/v1'),
});

export interface WebEnv {
  readonly apiBaseUrl: string;
}

export function loadEnv(source: Record<string, unknown> = import.meta.env): WebEnv {
  const normalized =
    source.VITE_API_BASE_URL === '' ? { ...source, VITE_API_BASE_URL: undefined } : source;
  const result = envSchema.safeParse(normalized);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return {
    apiBaseUrl: result.data.VITE_API_BASE_URL,
  };
}

export const env: WebEnv = loadEnv();
