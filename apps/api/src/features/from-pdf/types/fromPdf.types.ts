import type { PdfExportOptions, PdfToJpgOptions } from '@repo/shared';

export type PdfExportTarget = 'docx' | 'pptx' | 'xlsx';

export interface FromPdfOutputProvider {
  readonly dir: string;
  createFilePath(extension?: string): string;
}

export interface PdfToJpgInput {
  readonly inputPath: string;
  readonly options: PdfToJpgOptions;
  readonly outputPaths: FromPdfOutputProvider;
  readonly signal: AbortSignal;
}

export interface PdfExportInput {
  readonly inputPath: string;
  readonly originalFileName: string;
  readonly target: PdfExportTarget;
  readonly options: PdfExportOptions;
  readonly outputPaths: FromPdfOutputProvider;
  readonly signal: AbortSignal;
}

export interface PdfToPdfaInput {
  readonly inputPath: string;
  readonly originalFileName: string;
  readonly outputPaths: FromPdfOutputProvider;
  readonly signal: AbortSignal;
}

export interface FromPdfOutput {
  readonly filePath: string;
  readonly fileName: string;
  readonly contentType: string;
}

export interface PdfToJpgRepository {
  isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean>;
  getPageCount(inputPath: string, signal: AbortSignal): Promise<number>;
  convert(
    inputPath: string,
    dpi: PdfToJpgOptions['dpi'],
    format: PdfToJpgOptions['format'],
    outputPaths: FromPdfOutputProvider,
    signal: AbortSignal,
  ): Promise<{ readonly filePath: string; readonly count: number }>;
}

export interface PdfExportRepository {
  isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean>;
  getPageCount(inputPath: string, signal: AbortSignal): Promise<number>;
  exportPdf(
    inputPath: string,
    target: PdfExportTarget,
    ocrLocale: PdfExportOptions['ocrLocale'],
    outputPaths: FromPdfOutputProvider,
    signal: AbortSignal,
  ): Promise<string>;
}

export interface PdfToPdfaRepository {
  isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean>;
  convert(
    inputPath: string,
    outputPaths: FromPdfOutputProvider,
    signal: AbortSignal,
  ): Promise<string>;
}
