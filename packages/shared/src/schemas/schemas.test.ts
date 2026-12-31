import { describe, expect, it } from 'vitest';

import { MAX_PAGE_RANGE_INPUT_LENGTH } from '../constants/limits';
import { compressPdfOptionsSchema } from './compressPdf.schema';
import { htmlToPdfOptionsSchema } from './htmlToPdf.schema';
import { imageToPdfOptionsSchema } from './imageToPdf.schema';
import { pdfExportOptionsSchema } from './pdfExport.schema';
import { pdfToJpgOptionsSchema } from './pdfToJpg.schema';
import { splitPdfOptionsSchema } from './splitPdf.schema';

describe('option schemas', () => {
  it('parses imageToPdf defaults and rejects unknown keys', () => {
    expect(imageToPdfOptionsSchema.parse({})).toEqual({
      pageSize: 'fit',
      orientation: 'auto',
      margin: 'none',
    });
    expect(
      imageToPdfOptionsSchema.safeParse({
        pageSize: 'a4',
        orientation: 'landscape',
        margin: 'small',
      }).success,
    ).toBe(true);
    expect(imageToPdfOptionsSchema.safeParse({ extra: true }).success).toBe(false);
  });

  it('parses htmlToPdf defaults and rejects unknown keys', () => {
    expect(htmlToPdfOptionsSchema.parse({})).toEqual({ pageSize: 'a4' });
    expect(htmlToPdfOptionsSchema.safeParse({ pageSize: 'letter' }).success).toBe(true);
    expect(htmlToPdfOptionsSchema.safeParse({ pageSize: 'a5' }).success).toBe(false);
    expect(htmlToPdfOptionsSchema.safeParse({ extra: 1 }).success).toBe(false);
  });

  it('parses pdfToJpg defaults and validates dpi choices', () => {
    expect(pdfToJpgOptionsSchema.parse({})).toEqual({ dpi: 150, format: 'jpg' });
    expect(pdfToJpgOptionsSchema.safeParse({ dpi: 96 }).success).toBe(true);
    expect(pdfToJpgOptionsSchema.safeParse({ dpi: 200 }).success).toBe(true);
    expect(pdfToJpgOptionsSchema.safeParse({ dpi: 300 }).success).toBe(false);
    expect(pdfToJpgOptionsSchema.safeParse({ dpi: 150, extra: true }).success).toBe(false);
  });

  it('parses pdfExport defaults and validates ocrLocale', () => {
    expect(pdfExportOptionsSchema.parse({})).toEqual({ ocrLocale: 'en-US' });
    expect(pdfExportOptionsSchema.safeParse({ ocrLocale: 'de-DE' }).success).toBe(true);
    expect(pdfExportOptionsSchema.safeParse({ ocrLocale: 'invalid' }).success).toBe(false);
    expect(pdfExportOptionsSchema.safeParse({ extra: true }).success).toBe(false);
  });

  it('validates splitPdf modes and rejects unknown keys', () => {
    expect(splitPdfOptionsSchema.safeParse({ mode: 'all' }).success).toBe(true);
    expect(splitPdfOptionsSchema.safeParse({ mode: 'all', ranges: '1-2' }).success).toBe(false);
    expect(splitPdfOptionsSchema.safeParse({ mode: 'ranges', ranges: ' 1-3, 5 ' })).toEqual({
      success: true,
      data: { mode: 'ranges', ranges: '1-3, 5' },
    });
    expect(splitPdfOptionsSchema.safeParse({ mode: 'ranges', ranges: '' }).success).toBe(false);
    expect(
      splitPdfOptionsSchema.safeParse({
        mode: 'ranges',
        ranges: '1'.repeat(MAX_PAGE_RANGE_INPUT_LENGTH + 1),
      }).success,
    ).toBe(false);
  });

  it('parses compressPdf defaults and rejects unknown keys', () => {
    expect(compressPdfOptionsSchema.parse({})).toEqual({ level: 'medium', engine: 'local' });
    expect(compressPdfOptionsSchema.safeParse({ level: 'low' }).success).toBe(true);
    expect(compressPdfOptionsSchema.safeParse({ level: 'high' }).success).toBe(true);
    expect(compressPdfOptionsSchema.safeParse({ level: 'extreme' }).success).toBe(false);
    expect(compressPdfOptionsSchema.safeParse({ level: 'low', extra: true }).success).toBe(false);
  });
});
