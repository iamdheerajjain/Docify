import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type {
  ComparePdfOptions,
  CropPdfOptions,
  EditMetadataOptions,
  ImageConverterOptions,
  NupPdfOptions,
  PdfInspectionResult,
  PdfToLongImageOptions,
  PdfToTextOptions,
  RedactPdfOptions,
  ResizePdfOptions,
  SignPdfOptions,
  SvgToImageOptions,
  WatermarkPdfOptions,
} from '@repo/shared';

import type {
  ExtractImagesEngine,
  HtmlToPdfEngine,
  ImageConverterEngine,
  OfficeToPdfEngine,
  PdfAutotagEngine,
  PdfCompareEngine,
  PdfCropEngine,
  PdfEditMetadataEngine,
  PdfExportEngine,
  PdfFlattenEngine,
  PdfGrayscaleEngine,
  PdfInspectEngine,
  PdfLinearizeEngine,
  PdfMetadataInspectEngine,
  PdfNupEngine,
  PdfOcrEngine,
  PdfPagePreviewEngine,
  PdfProtectEngine,
  PdfRedactEngine,
  PdfRepairEngine,
  PdfResizeEngine,
  PdfRotateEngine,
  PdfSignEngine,
  PdfSplitEngine,
  PdfStripMetadataEngine,
  PdfToLongImageEngine,
  PdfToTextEngine,
  PdfUnlockEngine,
  PdfWatermarkEngine,
  SvgToImageEngine,
} from '@/shared/engines/engine.types';
import { markdownToStyledHtml } from '@/shared/engines/light/lightToolsEngine';
import { createZipArchive } from '@/shared/utils/createZip';

export interface ExtraToolsOutputProvider {
  readonly dir: string;
  createFilePath(extension?: string): string;
}

export interface ExtraToolsRepositoryDeps {
  readonly pdfInspect: PdfInspectEngine;
  readonly pdfSplit: PdfSplitEngine;
  readonly pdfToText: PdfToTextEngine;
  readonly extractImages: ExtractImagesEngine;
  readonly imageConverter: ImageConverterEngine;
  readonly officeToPdf: OfficeToPdfEngine;
  readonly htmlToPdf: HtmlToPdfEngine;
  readonly pdfExport: PdfExportEngine;
  readonly pdfOcr: PdfOcrEngine;
  readonly pdfAutotag: PdfAutotagEngine;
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
  readonly pdfGrayscale: PdfGrayscaleEngine;
  readonly pdfRepair: PdfRepairEngine;
  readonly pdfLinearize: PdfLinearizeEngine;
  readonly pdfProtect: PdfProtectEngine;
  readonly pdfUnlock: PdfUnlockEngine;
  readonly pdfRotate: PdfRotateEngine;
}

export function createExtraToolsRepository(deps: ExtraToolsRepositoryDeps) {
  return {
    isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean> {
      return deps.pdfInspect.isEncrypted({ inputPath, signal });
    },
    getPageCount(inputPath: string, signal: AbortSignal): Promise<number> {
      return deps.pdfInspect.getPageCount({ inputPath, signal });
    },
    async pdfToText(
      inputPath: string,
      options: PdfToTextOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('txt');
      await deps.pdfToText.extractText({ inputPath, outputPath, layout: options.layout, signal });
      return outputPath;
    },
    async extractImages(
      inputPath: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<{ readonly filePath: string; readonly count: number }> {
      const imagesDir = join(outputPaths.dir, 'extracted-images');
      await mkdir(imagesDir, { recursive: true });
      const files = await deps.extractImages.extract({ inputPath, outputDir: imagesDir, signal });
      if (files.length === 1 && files[0]) {
        return { filePath: files[0], count: 1 };
      }
      const zipPath = outputPaths.createFilePath('zip');
      const entries = files.map((filePath, index) => ({
        filePath,
        name: `image-${String(index + 1).padStart(3, '0')}.png`,
      }));
      await createZipArchive(entries, zipPath, signal);
      return { filePath: zipPath, count: files.length };
    },
    async convertImages(
      files: readonly { readonly path: string; readonly baseName: string }[],
      options: ImageConverterOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<{ readonly filePath: string; readonly count: number }> {
      if (files.length === 1 && files[0]) {
        const outputPath = outputPaths.createFilePath(options.format);
        await deps.imageConverter.convert({
          inputPath: files[0].path,
          outputPath,
          options,
          signal,
        });
        return { filePath: outputPath, count: 1 };
      }

      const entries: { filePath: string; name: string }[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file) continue;
        const outputPath = outputPaths.createFilePath(options.format);
        await deps.imageConverter.convert({ inputPath: file.path, outputPath, options, signal });
        entries.push({
          filePath: outputPath,
          name: `${file.baseName || `image-${i + 1}`}.${options.format}`,
        });
      }
      const zipPath = outputPaths.createFilePath('zip');
      await createZipArchive(entries, zipPath, signal);
      return { filePath: zipPath, count: entries.length };
    },
    async grayscalePdf(
      inputPath: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfGrayscale.convert({ inputPath, outputPath, signal });
      return outputPath;
    },
    async repairPdf(
      inputPath: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfRepair.repair({ inputPath, outputPath, signal });
      return outputPath;
    },
    async linearizePdf(
      inputPath: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfLinearize.linearize({ inputPath, outputPath, signal });
      return outputPath;
    },
    async protectPdf(
      inputPath: string,
      options: {
        userPassword: string;
        ownerPassword?: string;
        allowPrint: boolean;
        allowCopy: boolean;
      },
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfProtect.protect({
        inputPath,
        outputPath,
        userPassword: options.userPassword,
        ...(options.ownerPassword ? { ownerPassword: options.ownerPassword } : {}),
        allowPrint: options.allowPrint,
        allowCopy: options.allowCopy,
        signal,
      });
      return outputPath;
    },
    async unlockPdf(
      inputPath: string,
      password: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfUnlock.unlock({ inputPath, outputPath, password, signal });
      return outputPath;
    },
    async rotatePdf(
      inputPath: string,
      angle: 90 | 180 | 270,
      ranges: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfRotate.rotate({ inputPath, outputPath, angle, ranges, signal });
      return outputPath;
    },
    async organizePages(
      inputPath: string,
      pages: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfSplit.extractRanges({ inputPath, ranges: pages, outputPath, signal });
      return outputPath;
    },
    async pdfToRtf(
      inputPath: string,
      ocrLocale: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('rtf');
      await deps.pdfExport.exportPdf({ inputPath, outputPath, target: 'rtf', ocrLocale, signal });
      return outputPath;
    },
    async moreToPdf(
      inputPath: string,
      inputExtension: 'rtf' | 'txt' | 'bmp' | 'gif' | 'tiff' | 'tif',
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.officeToPdf.convert({ inputPath, inputExtension, outputPath, signal });
      return outputPath;
    },
    async ocrPdf(
      inputPath: string,
      ocrLocale: string,
      ocrType: 'searchable_image' | 'searchable_image_exact',
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfOcr.ocr({ inputPath, outputPath, ocrLocale, ocrType, signal });
      return outputPath;
    },
    async autotagPdf(
      inputPath: string,
      shiftHeadings: boolean,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfAutotag.autotag({ inputPath, outputPath, shiftHeadings, signal });
      return outputPath;
    },
    async watermarkPdf(
      inputPath: string,
      pageCount: number,
      options: WatermarkPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfWatermark.applyOverlay({ inputPath, outputPath, pageCount, options, signal });
      return outputPath;
    },
    async markdownToPdf(
      inputPath: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const markdown = await readFile(inputPath, 'utf8');
      const htmlPath = outputPaths.createFilePath('html');
      const outputPath = outputPaths.createFilePath('pdf');
      await writeFile(htmlPath, markdownToStyledHtml(markdown), 'utf8');
      try {
        await deps.htmlToPdf.convert({
          inputPath: htmlPath,
          inputExtension: 'html',
          outputPath,
          options: { pageSize: 'a4' },
          signal,
        });
      } finally {
        await rm(htmlPath, { force: true });
      }
      return outputPath;
    },
    async stripMetadata(
      inputPath: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfStripMetadata.strip({ inputPath, outputPath, signal });
      return outputPath;
    },
    async pdfToLongImage(
      inputPath: string,
      options: PdfToLongImageOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const tempDir = join(outputPaths.dir, 'long-image-pages');
      await mkdir(tempDir, { recursive: true });
      const outputPath = outputPaths.createFilePath(options.format);
      await deps.pdfToLongImage.convert({ inputPath, outputPath, tempDir, options, signal });
      return outputPath;
    },
    async svgToImage(
      inputPath: string,
      options: SvgToImageOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath(options.format);
      await deps.svgToImage.convert({ inputPath, outputPath, options, signal });
      return outputPath;
    },
    async signPdf(
      inputPath: string,
      pageCount: number,
      options: SignPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfSign.sign({ inputPath, outputPath, pageCount, options, signal });
      return outputPath;
    },
    async cropPdf(
      inputPath: string,
      options: CropPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfCrop.crop({ inputPath, outputPath, options, signal });
      return outputPath;
    },
    async nupPdf(
      inputPath: string,
      options: NupPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const tempDir = join(outputPaths.dir, 'nup-pages');
      await mkdir(tempDir, { recursive: true });
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfNup.createNup({ inputPath, outputPath, tempDir, options, signal });
      return outputPath;
    },
    async resizePdf(
      inputPath: string,
      options: ResizePdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfResize.resize({ inputPath, outputPath, options, signal });
      return outputPath;
    },
    async flattenPdf(
      inputPath: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfFlatten.flatten({ inputPath, outputPath, signal });
      return outputPath;
    },
    inspectPdf(inputPath: string, signal: AbortSignal): Promise<PdfInspectionResult> {
      return deps.pdfMetadataInspect.inspect({ inputPath, signal });
    },
    async editMetadata(
      inputPath: string,
      options: EditMetadataOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfEditMetadata.editMetadata({ inputPath, outputPath, options, signal });
      return outputPath;
    },
    async renderPagePreview(
      inputPath: string,
      page: number,
      dpi: 72 | 96 | 120,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('png');
      await deps.pdfPagePreview.renderPage({ inputPath, outputPath, page, dpi, signal });
      return outputPath;
    },
    async redactPdf(
      inputPath: string,
      options: RedactPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const tempDir = join(outputPaths.dir, 'redact-pages');
      await mkdir(tempDir, { recursive: true });
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfRedact.redact({ inputPath, outputPath, tempDir, options, signal });
      return outputPath;
    },
    async comparePdf(
      firstPath: string,
      secondPath: string,
      options: ComparePdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const tempDir = join(outputPaths.dir, 'compare-pages');
      await mkdir(tempDir, { recursive: true });
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.pdfCompare.compare({
        firstPath,
        secondPath,
        outputPath,
        tempDir,
        options,
        signal,
      });
      return outputPath;
    },
  };
}

export type ExtraToolsRepository = ReturnType<typeof createExtraToolsRepository>;
