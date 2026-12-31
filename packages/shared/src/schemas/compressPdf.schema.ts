import { z } from 'zod';

export const compressPdfOptionsSchema = z.strictObject({
  level: z.enum(['low', 'medium', 'high']).default('medium'),
});

export type CompressPdfOptions = z.infer<typeof compressPdfOptionsSchema>;
