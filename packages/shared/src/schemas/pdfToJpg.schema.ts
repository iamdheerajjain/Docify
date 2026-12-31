import { z } from 'zod';

export const PDF_TO_JPG_DPI_OPTIONS = [96, 150, 200] as const;
export const PDF_IMAGE_FORMATS = ['jpg', 'png', 'tiff', 'webp'] as const;

export const pdfToJpgOptionsSchema = z.strictObject({
  dpi: z.union([z.literal(96), z.literal(150), z.literal(200)]).default(150),
  format: z.enum(PDF_IMAGE_FORMATS).default('jpg'),
});

export type PdfToJpgOptions = z.infer<typeof pdfToJpgOptionsSchema>;
export type PdfImageFormat = (typeof PDF_IMAGE_FORMATS)[number];
