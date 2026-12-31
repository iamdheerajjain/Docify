import { z } from 'zod';

export const htmlToPdfOptionsSchema = z.strictObject({
  pageSize: z.enum(['a4', 'letter']).default('a4'),
});

export type HtmlToPdfOptions = z.infer<typeof htmlToPdfOptionsSchema>;
