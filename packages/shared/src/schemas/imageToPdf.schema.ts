import { z } from 'zod';

export const imageToPdfOptionsSchema = z.strictObject({
  pageSize: z.enum(['fit', 'a4']).default('fit'),
  orientation: z.enum(['auto', 'portrait', 'landscape']).default('auto'),
  margin: z.enum(['none', 'small']).default('none'),
});

export type ImageToPdfOptions = z.infer<typeof imageToPdfOptionsSchema>;
