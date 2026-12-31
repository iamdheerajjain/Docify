import type {
  ComparePdfOptions,
  CompressPdfOptions,
  CropPdfOptions,
  EditMetadataOptions,
  HtmlToPdfOptions,
  ImageConverterOptions,
  ImageToPdfOptions,
  NupPdfOptions,
  PdfInspectionResult,
  PdfToJpgOptions,
  PdfToLongImageOptions,
  PdfToTextOptions,
  RedactPdfOptions,
  ResizePdfOptions,
  SignPdfOptions,
  SvgToImageOptions,
  WatermarkPdfOptions,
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
    format?: PdfToJpgOptions['format'];
    signal: AbortSignal;
  }): Promise<readonly string[]>;
}

export interface PdfToTextEngine {
  extractText(input: {
    inputPath: string;
    outputPath: string;
    layout: PdfToTextOptions['layout'];
    signal: AbortSignal;
  }): Promise<void>;
}

export interface ExtractImagesEngine {
  extract(input: {
    inputPath: string;
    outputDir: string;
    signal: AbortSignal;
  }): Promise<readonly string[]>;
}

export interface ImageConverterEngine {
  convert(input: {
    inputPath: string;
    outputPath: string;
    options: ImageConverterOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfGrayscaleEngine {
  convert(input: { inputPath: string; outputPath: string; signal: AbortSignal }): Promise<void>;
}

export interface PdfRepairEngine {
  repair(input: { inputPath: string; outputPath: string; signal: AbortSignal }): Promise<void>;
}

export interface PdfLinearizeEngine {
  linearize(input: { inputPath: string; outputPath: string; signal: AbortSignal }): Promise<void>;
}

export interface PdfProtectEngine {
  protect(input: {
    inputPath: string;
    outputPath: string;
    userPassword: string;
    ownerPassword?: string;
    allowPrint: boolean;
    allowCopy: boolean;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfUnlockEngine {
  unlock(input: {
    inputPath: string;
    outputPath: string;
    password: string;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfRotateEngine {
  rotate(input: {
    inputPath: string;
    outputPath: string;
    angle: 90 | 180 | 270;
    ranges: string;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfLocalCompressEngine {
  compress(input: {
    inputPath: string;
    outputPath: string;
    level: CompressPdfOptions['level'];
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfWatermarkEngine {
  applyOverlay(input: {
    inputPath: string;
    outputPath: string;
    pageCount: number;
    options: WatermarkPdfOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfStripMetadataEngine {
  strip(input: { inputPath: string; outputPath: string; signal: AbortSignal }): Promise<void>;
}

export interface PdfToLongImageEngine {
  convert(input: {
    inputPath: string;
    outputPath: string;
    tempDir: string;
    options: PdfToLongImageOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface SvgToImageEngine {
  convert(input: {
    inputPath: string;
    outputPath: string;
    options: SvgToImageOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfSignEngine {
  sign(input: {
    inputPath: string;
    outputPath: string;
    pageCount: number;
    options: SignPdfOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfCropEngine {
  crop(input: {
    inputPath: string;
    outputPath: string;
    options: CropPdfOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfNupEngine {
  createNup(input: {
    inputPath: string;
    outputPath: string;
    tempDir: string;
    options: NupPdfOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfResizeEngine {
  resize(input: {
    inputPath: string;
    outputPath: string;
    options: ResizePdfOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfFlattenEngine {
  flatten(input: { inputPath: string; outputPath: string; signal: AbortSignal }): Promise<void>;
}

export interface PdfMetadataInspectEngine {
  inspect(input: { inputPath: string; signal: AbortSignal }): Promise<PdfInspectionResult>;
}

export interface PdfEditMetadataEngine {
  editMetadata(input: {
    inputPath: string;
    outputPath: string;
    options: EditMetadataOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfPagePreviewEngine {
  renderPage(input: {
    inputPath: string;
    outputPath: string;
    page: number;
    dpi: 72 | 96 | 120;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfRedactEngine {
  redact(input: {
    inputPath: string;
    outputPath: string;
    tempDir: string;
    options: RedactPdfOptions;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfCompareEngine {
  compare(input: {
    firstPath: string;
    secondPath: string;
    outputPath: string;
    tempDir: string;
    options: ComparePdfOptions;
    signal: AbortSignal;
  }): Promise<void>;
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
    inputExtension:
      | 'doc'
      | 'docx'
      | 'ppt'
      | 'pptx'
      | 'xls'
      | 'xlsx'
      | 'rtf'
      | 'txt'
      | 'bmp'
      | 'gif'
      | 'tiff'
      | 'tif';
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
    target: 'docx' | 'pptx' | 'xlsx' | 'rtf';
    ocrLocale: string;
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfOcrEngine {
  ocr(input: {
    inputPath: string;
    outputPath: string;
    ocrLocale: string;
    ocrType: 'searchable_image' | 'searchable_image_exact';
    signal: AbortSignal;
  }): Promise<void>;
}

export interface PdfAutotagEngine {
  autotag(input: {
    inputPath: string;
    outputPath: string;
    shiftHeadings: boolean;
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
  readonly pdfToText: PdfToTextEngine;
  readonly extractImages: ExtractImagesEngine;
  readonly imageConverter: ImageConverterEngine;
  readonly pdfToPdfa: PdfToPdfaEngine;
  readonly pdfGrayscale: PdfGrayscaleEngine;
  readonly pdfRepair: PdfRepairEngine;
  readonly pdfLinearize: PdfLinearizeEngine;
  readonly pdfProtect: PdfProtectEngine;
  readonly pdfUnlock: PdfUnlockEngine;
  readonly pdfRotate: PdfRotateEngine;
  readonly pdfLocalCompress: PdfLocalCompressEngine;
  readonly pdfWatermark: PdfWatermarkEngine;
  readonly pdfStripMetadata: PdfStripMetadataEngine;
  readonly pdfToLongImage: PdfToLongImageEngine;
  readonly svgToImage: SvgToImageEngine;
  readonly pdfSign: PdfSignEngine;
  readonly pdfCrop: PdfCropEngine;
  readonly pdfNup: PdfNupEngine;
  readonly pdfResize: PdfResizeEngine;
  readonly pdfFlatten: PdfFlattenEngine;
  readonly pdfMetadataInspect: PdfMetadataInspectEngine;
  readonly pdfEditMetadata: PdfEditMetadataEngine;
  readonly pdfPagePreview: PdfPagePreviewEngine;
  readonly pdfRedact: PdfRedactEngine;
  readonly pdfCompare: PdfCompareEngine;
  readonly imageToPdf: ImageToPdfEngine;
  readonly officeToPdf: OfficeToPdfEngine;
  readonly htmlToPdf: HtmlToPdfEngine;
  readonly pdfExport: PdfExportEngine;
  readonly pdfOcr: PdfOcrEngine;
  readonly pdfAutotag: PdfAutotagEngine;
  readonly pdfCompress: PdfCompressEngine;
}
