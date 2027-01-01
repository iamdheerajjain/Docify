import { z } from 'zod';

const envSchema = z
  .object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    WEB_ORIGIN: z
      .url()
      .default('http://localhost:5173')
      .transform((value) => new URL(value).origin),
    ENGINE_MODE: z.enum(['mock', 'live']).default('mock'),
    PDF_SERVICES_CLIENT_ID: z.string().optional(),
    PDF_SERVICES_CLIENT_SECRET: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.ENGINE_MODE === 'live') {
      if (!env.PDF_SERVICES_CLIENT_ID || env.PDF_SERVICES_CLIENT_ID.trim() === '') {
        ctx.addIssue({
          code: 'custom',
          path: ['PDF_SERVICES_CLIENT_ID'],
          message: 'PDF_SERVICES_CLIENT_ID is required when ENGINE_MODE is live.',
        });
      }
      if (!env.PDF_SERVICES_CLIENT_SECRET || env.PDF_SERVICES_CLIENT_SECRET.trim() === '') {
        ctx.addIssue({
          code: 'custom',
          path: ['PDF_SERVICES_CLIENT_SECRET'],
          message: 'PDF_SERVICES_CLIENT_SECRET is required when ENGINE_MODE is live.',
        });
      }
    }
  });

export type AppConfig = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return result.data;
}
