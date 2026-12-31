import { z } from 'zod';

export const OCR_LOCALES = [
  'en-US',
  'en-GB',
  'fr-FR',
  'de-DE',
  'es-ES',
  'it-IT',
  'pt-BR',
  'nl-NL',
  'sv-SE',
  'da-DK',
  'fi-FI',
  'nb-NO',
  'pl-PL',
  'cs-CZ',
  'hu-HU',
  'ro-RO',
  'ru-RU',
  'tr-TR',
  'ja-JP',
  'ko-KR',
  'zh-CN',
  'zh-TW',
] as const;

export const pdfExportOptionsSchema = z.strictObject({
  ocrLocale: z.enum(OCR_LOCALES).default('en-US'),
});

export type PdfExportOptions = z.infer<typeof pdfExportOptionsSchema>;
