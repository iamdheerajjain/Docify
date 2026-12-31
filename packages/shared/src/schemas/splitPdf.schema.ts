import { z } from 'zod';

import { MAX_PAGE_RANGE_INPUT_LENGTH } from '../constants/limits';

export const splitPdfOptionsSchema = z.discriminatedUnion('mode', [
  z.strictObject({
    mode: z.literal('all'),
  }),
  z.strictObject({
    mode: z.literal('ranges'),
    ranges: z
      .string()
      .trim()
      .min(1, 'Enter pages like 1-3, 5.')
      .max(MAX_PAGE_RANGE_INPUT_LENGTH, 'Page range text is too long.'),
  }),
]);

export type SplitPdfOptions = z.infer<typeof splitPdfOptionsSchema>;
