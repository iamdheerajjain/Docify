import { z } from 'zod';

export const pdfToTextOptionsSchema = z.strictObject({
  layout: z.enum(['layout', 'plain']).default('layout'),
});

export type PdfToTextOptions = z.infer<typeof pdfToTextOptionsSchema>;

export const IMAGE_CONVERTER_FORMATS = ['jpg', 'png', 'webp', 'avif', 'tiff'] as const;

export const imageConverterOptionsSchema = z.strictObject({
  format: z.enum(IMAGE_CONVERTER_FORMATS).default('webp'),
  quality: z.number().int().min(10).max(100).default(85),
  maxWidth: z.number().int().min(16).max(8000).optional(),
});

export type ImageConverterOptions = z.infer<typeof imageConverterOptionsSchema>;
export type ImageConverterFormat = (typeof IMAGE_CONVERTER_FORMATS)[number];

export const protectPdfOptionsSchema = z.strictObject({
  userPassword: z.string().min(1, 'Password is required').max(128),
  ownerPassword: z.string().max(128).optional(),
  allowPrint: z.boolean().default(true),
  allowCopy: z.boolean().default(true),
});

export type ProtectPdfOptions = z.infer<typeof protectPdfOptionsSchema>;

export const unlockPdfOptionsSchema = z.strictObject({
  password: z.string().min(1, 'Password is required').max(128),
});

export type UnlockPdfOptions = z.infer<typeof unlockPdfOptionsSchema>;

const PAGE_RANGE_REGEX = /^\s*(\d+|z)(\s*-\s*(\d+|z))?(\s*,\s*(\d+|z)(\s*-\s*(\d+|z))?)*\s*$/i;

export const rotatePdfOptionsSchema = z.strictObject({
  angle: z.union([z.literal(90), z.literal(180), z.literal(270)]).default(90),
  ranges: z
    .string()
    .trim()
    .max(200)
    .refine((value) => value === '' || PAGE_RANGE_REGEX.test(value), {
      message: 'Enter pages like 1-3,5 or leave blank for all pages.',
    })
    .default(''),
});

export type RotatePdfOptions = z.infer<typeof rotatePdfOptionsSchema>;

export const organizePagesOptionsSchema = z.strictObject({
  pages: z
    .string()
    .trim()
    .min(1, 'Enter a page selection such as 3,1,2 or 1-4.')
    .max(300)
    .refine((value) => PAGE_RANGE_REGEX.test(value), {
      message: 'Enter pages or ranges separated by commas (for example: 3,1,2-5).',
    }),
});

export type OrganizePagesOptions = z.infer<typeof organizePagesOptionsSchema>;

export const ocrPdfOptionsSchema = z.strictObject({
  ocrLocale: z.string().trim().min(2).max(16).default('en-US'),
  ocrType: z.enum(['searchable_image', 'searchable_image_exact']).default('searchable_image'),
});

export type OcrPdfOptions = z.infer<typeof ocrPdfOptionsSchema>;

export const autotagPdfOptionsSchema = z.strictObject({
  shiftHeadings: z.boolean().default(false),
});

export type AutotagPdfOptions = z.infer<typeof autotagPdfOptionsSchema>;

export const watermarkPdfOptionsSchema = z
  .strictObject({
    watermarkText: z.string().trim().max(80).default(''),
    headerText: z.string().trim().max(120).default(''),
    footerText: z.string().trim().max(120).default(''),
    addPageNumbers: z.boolean().default(false),
    opacity: z.number().min(0.1).max(0.8).default(0.25),
  })
  .refine(
    (data) =>
      data.watermarkText.length > 0 ||
      data.headerText.length > 0 ||
      data.footerText.length > 0 ||
      data.addPageNumbers,
    { message: 'Enter watermark, header, footer text, or enable page numbers.' },
  );

export type WatermarkPdfOptions = z.infer<typeof watermarkPdfOptionsSchema>;

export const pdfToLongImageOptionsSchema = z.strictObject({
  format: z.enum(['png', 'jpg', 'webp']).default('png'),
  dpi: z.union([z.literal(96), z.literal(150)]).default(96),
});

export type PdfToLongImageOptions = z.infer<typeof pdfToLongImageOptionsSchema>;

export const svgToImageOptionsSchema = z.strictObject({
  format: z.enum(['png', 'jpg', 'pdf']).default('png'),
  width: z.number().int().min(32).max(4096).default(1024),
});

export type SvgToImageOptions = z.infer<typeof svgToImageOptionsSchema>;

export const signPdfOptionsSchema = z
  .strictObject({
    mode: z.enum(['type', 'draw', 'image']).default('type'),
    text: z.string().trim().max(80).default(''),
    signatureDataUrl: z
      .string()
      .max(2_000_000)
      .refine(
        (value) =>
          value === '' ||
          value.startsWith('data:image/png;base64,') ||
          value.startsWith('data:image/jpeg;base64,'),
        { message: 'Signature image must be a PNG or JPEG data URL.' },
      )
      .default(''),
    position: z
      .enum(['bottom-right', 'bottom-left', 'bottom-center', 'top-right', 'top-left', 'center'])
      .default('bottom-right'),
    page: z.enum(['first', 'last', 'all', 'custom']).default('last'),
    customPage: z.number().int().min(1).max(5000).optional(),
    width: z.number().int().min(60).max(320).default(160),
  })
  .refine(
    (data) =>
      (data.mode === 'type' && data.text.length > 0) ||
      ((data.mode === 'draw' || data.mode === 'image') && data.signatureDataUrl.length > 0),
    { message: 'Enter your signature text or provide a drawn/uploaded signature image.' },
  );

export type SignPdfOptions = z.infer<typeof signPdfOptionsSchema>;

export const cropPdfOptionsSchema = z.strictObject({
  top: z.number().min(0).max(300).default(36),
  right: z.number().min(0).max(300).default(36),
  bottom: z.number().min(0).max(300).default(36),
  left: z.number().min(0).max(300).default(36),
});

export type CropPdfOptions = z.infer<typeof cropPdfOptionsSchema>;

export const nupPdfOptionsSchema = z.strictObject({
  pagesPerSheet: z.union([z.literal(2), z.literal(4)]).default(2),
  orientation: z.enum(['landscape', 'portrait']).default('landscape'),
  margin: z.number().int().min(0).max(72).default(18),
  dpi: z.union([z.literal(96), z.literal(150)]).default(150),
});

export type NupPdfOptions = z.infer<typeof nupPdfOptionsSchema>;

export const resizePdfOptionsSchema = z.strictObject({
  pageSize: z.enum(['a4', 'letter', 'legal', 'a3', 'a5', 'custom']).default('a4'),
  orientation: z.enum(['portrait', 'landscape']).default('portrait'),
  customWidthPt: z.number().min(72).max(2880).optional(),
  customHeightPt: z.number().min(72).max(2880).optional(),
});

export type ResizePdfOptions = z.infer<typeof resizePdfOptionsSchema>;

export const editMetadataOptionsSchema = z.strictObject({
  title: z.string().trim().max(256).default(''),
  author: z.string().trim().max(256).default(''),
  subject: z.string().trim().max(256).default(''),
  keywords: z.string().trim().max(512).default(''),
});

export type EditMetadataOptions = z.infer<typeof editMetadataOptionsSchema>;

export interface PdfInspectionResult {
  readonly pageCount: number;
  readonly pdfVersion: string;
  readonly fileSizeBytes: number;
  readonly pageSize: string;
  readonly encrypted: boolean;
  readonly linearized: boolean;
  readonly title: string;
  readonly author: string;
  readonly subject: string;
  readonly keywords: string;
  readonly creator: string;
  readonly producer: string;
  readonly creationDate: string;
  readonly modDate: string;
  readonly fonts: readonly string[];
}

export const redactionBoxSchema = z.strictObject({
  page: z.number().int().min(1).max(500),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  width: z.number().min(0.005).max(1),
  height: z.number().min(0.005).max(1),
});

export type RedactionBox = z.infer<typeof redactionBoxSchema>;

export const redactPdfOptionsSchema = z.strictObject({
  boxes: z.array(redactionBoxSchema).min(1, 'Draw or add at least one redaction box.').max(200),
  dpi: z.union([z.literal(120), z.literal(150)]).default(150),
});

export type RedactPdfOptions = z.infer<typeof redactPdfOptionsSchema>;

export const pdfPagePreviewOptionsSchema = z.strictObject({
  page: z.number().int().min(1).max(500).default(1),
  dpi: z.union([z.literal(72), z.literal(96), z.literal(120)]).default(96),
});

export type PdfPagePreviewOptions = z.infer<typeof pdfPagePreviewOptionsSchema>;

export const comparePdfOptionsSchema = z.strictObject({
  dpi: z.union([z.literal(72), z.literal(96), z.literal(120)]).default(96),
  threshold: z.number().int().min(5).max(80).default(20),
});

export type ComparePdfOptions = z.infer<typeof comparePdfOptionsSchema>;
