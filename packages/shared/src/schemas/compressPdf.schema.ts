import { z } from 'zod';

export const compressPdfOptionsSchema = z.strictObject({
  level: z.enum(['low', 'medium', 'high']).default('medium'),
  engine: z.enum(['local', 'adobe']).default('local'),
});

export type CompressPdfOptions = z.infer<typeof compressPdfOptionsSchema>;
