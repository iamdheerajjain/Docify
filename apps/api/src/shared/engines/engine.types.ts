import type {
  CompressPdfOptions,
  HtmlToPdfOptions,
  ImageToPdfOptions,
  PdfToJpgOptions,
} from '@repo/shared';

export interface PdfMergeEngine {
  merge(input: {
    inputPaths: readonly string[];
    outputPath: string;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfSplitEngine {
  extractRanges(input: {
    inputPath: string;
    ranges: string;
    outputPath: string;
    signal: AbortSignal;
  }): Promise<void>;
  splitAll(input: {
    inputPath: string;
    outputDir: string;
    signal: AbortSignal;
  }): Promise<readonly string[]>;
}

export interface PdfInspectEngine {
  getPageCount(input: { inputPath: string; signal: AbortSignal }): Promise<number>;
  isEncrypted(input: { inputPath: string; signal: AbortSignal }): Promise<boolean>;
}

export interface PdfToJpgEngine {
  convert(input: {
    inputPath: string;
    outputDir: string;
    dpi: PdfToJpgOptions['dpi'];
    signal: AbortSignal;
  }): Promise<readonly string[]>;
}

export interface PdfToPdfaEngine {
  convert(input: { inputPath: string; outputPath: string; signal: AbortSignal }): Promise<void>;
}

export interface ImageToPdfEngine {
  convert(input: {
    inputPaths: readonly string[];
    outputPath: string;
    options: ImageToPdfOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface OfficeToPdfEngine {
  convert(input: {
    inputPath: string;
    inputExtension: 'doc' | 'docx' | 'ppt' | 'pptx' | 'xls' | 'xlsx';
    outputPath: string;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface HtmlToPdfEngine {
  convert(input: {
    inputPath: string;
    inputExtension: 'html' | 'zip';
    outputPath: string;
    options: HtmlToPdfOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfExportEngine {
  exportPdf(input: {
    inputPath: string;
    outputPath: string;
    target: 'docx' | 'pptx' | 'xlsx';
    ocrLocale: string;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfCompressEngine {
  compress(input: {
    inputPath: string;
    outputPath: string;
    level: CompressPdfOptions['level'];
    signal: AbortSignal;
  }): Promise<void>;
}

export interface EngineRegistry {
  readonly pdfMerge: PdfMergeEngine;
  readonly pdfSplit: PdfSplitEngine;
  readonly pdfInspect: PdfInspectEngine;
  readonly pdfToJpg: PdfToJpgEngine;
  readonly pdfToPdfa: PdfToPdfaEngine;
  readonly imageToPdf: ImageToPdfEngine;
  readonly officeToPdf: OfficeToPdfEngine;
  readonly htmlToPdf: HtmlToPdfEngine;
  readonly pdfExport: PdfExportEngine;
  readonly pdfCompress: PdfCompressEngine;
}
