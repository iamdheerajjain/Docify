import { extname } from 'node:path';
import type {
  AutotagPdfOptions,
  ComparePdfOptions,
  CropPdfOptions,
  EditMetadataOptions,
  ImageConverterFormat,
  ImageConverterOptions,
  NupPdfOptions,
  OcrPdfOptions,
  OrganizePagesOptions,
  PdfExportOptions,
  PdfInspectionResult,
  PdfPagePreviewOptions,
  PdfToLongImageOptions,
  PdfToTextOptions,
  ProtectPdfOptions,
  RedactPdfOptions,
  ResizePdfOptions,
  RotatePdfOptions,
  SignPdfOptions,
  SvgToImageOptions,
  UnlockPdfOptions,
  WatermarkPdfOptions,
} from '@repo/shared';

import { AppError } from '@/shared/errors/AppError';
import type {
  ExtraToolsOutputProvider,
  ExtraToolsRepository,
} from '../repositories/extraTools.repository';

export interface ExtraToolResult {
  readonly filePath: string;
  readonly fileName: string;
  readonly contentType: string;
}

function getBaseName(fileName: string): string {
  const ext = extname(fileName);
  const base = ext ? fileName.slice(0, -ext.length) : fileName;
  return base.trim() || 'document';
}

const IMAGE_MIME_TYPES: Readonly<Record<ImageConverterFormat, string>> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  tiff: 'image/tiff',
};

async function ensureNotEncrypted(
  repository: ExtraToolsRepository,
  inputPath: string,
  signal: AbortSignal,
): Promise<void> {
  const encrypted = await repository.isEncrypted(inputPath, signal);
  if (encrypted) {
    throw new AppError('PASSWORD_PROTECTED');
  }
}

export function createExtraToolsService(repository: ExtraToolsRepository) {
  return {
    async pdfToText(
      inputPath: string,
      originalFileName: string,
      options: PdfToTextOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.pdfToText(inputPath, options, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}.txt`,
        contentType: 'text/plain; charset=utf-8',
      };
    },

    async extractImages(
      inputPath: string,
      originalFileName: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const result = await repository.extractImages(inputPath, outputPaths, signal);
      const base = getBaseName(originalFileName);
      if (result.count === 1) {
        return {
          filePath: result.filePath,
          fileName: `${base}-image.png`,
          contentType: 'image/png',
        };
      }
      return {
        filePath: result.filePath,
        fileName: `${base}-images.zip`,
        contentType: 'application/zip',
      };
    },

    async convertImages(
      files: readonly { readonly path: string; readonly originalname: string }[],
      options: ImageConverterOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      const prepared = files.map((file) => ({
        path: file.path,
        baseName: getBaseName(file.originalname),
      }));
      const result = await repository.convertImages(prepared, options, outputPaths, signal);
      if (result.count === 1 && prepared[0]) {
        return {
          filePath: result.filePath,
          fileName: `${prepared[0].baseName}.${options.format}`,
          contentType: IMAGE_MIME_TYPES[options.format],
        };
      }
      return {
        filePath: result.filePath,
        fileName: `converted-images-${options.format}.zip`,
        contentType: 'application/zip',
      };
    },

    async grayscalePdf(
      inputPath: string,
      originalFileName: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.grayscalePdf(inputPath, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-grayscale.pdf`,
        contentType: 'application/pdf',
      };
    },

    async repairPdf(
      inputPath: string,
      originalFileName: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      const filePath = await repository.repairPdf(inputPath, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-repaired.pdf`,
        contentType: 'application/pdf',
      };
    },

    async linearizePdf(
      inputPath: string,
      originalFileName: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.linearizePdf(inputPath, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-linearized.pdf`,
        contentType: 'application/pdf',
      };
    },

    async protectPdf(
      inputPath: string,
      originalFileName: string,
      options: ProtectPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.protectPdf(
        inputPath,
        {
          userPassword: options.userPassword,
          ...(options.ownerPassword ? { ownerPassword: options.ownerPassword } : {}),
          allowPrint: options.allowPrint,
          allowCopy: options.allowCopy,
        },
        outputPaths,
        signal,
      );
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-protected.pdf`,
        contentType: 'application/pdf',
      };
    },

    async unlockPdf(
      inputPath: string,
      originalFileName: string,
      options: UnlockPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      const filePath = await repository.unlockPdf(inputPath, options.password, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-unlocked.pdf`,
        contentType: 'application/pdf',
      };
    },

    async rotatePdf(
      inputPath: string,
      originalFileName: string,
      options: RotatePdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.rotatePdf(
        inputPath,
        options.angle,
        options.ranges,
        outputPaths,
        signal,
      );
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-rotated.pdf`,
        contentType: 'application/pdf',
      };
    },

    async organizePages(
      inputPath: string,
      originalFileName: string,
      options: OrganizePagesOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const pageCount = await repository.getPageCount(inputPath, signal);
      const normalized = options.pages.replace(/\s+/g, '');
      const segments = normalized.split(',');
      for (const seg of segments) {
        const [startRaw, endRaw] = seg.split('-');
        const checkBound = (raw: string | undefined): void => {
          if (!raw || raw.toLowerCase() === 'z') return;
          const num = Number.parseInt(raw, 10);
          if (!Number.isInteger(num) || num < 1 || num > pageCount) {
            throw new AppError('INVALID_PAGE_RANGE');
          }
        };
        checkBound(startRaw);
        checkBound(endRaw);
      }
      const filePath = await repository.organizePages(inputPath, normalized, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-organized.pdf`,
        contentType: 'application/pdf',
      };
    },

    async pdfToRtf(
      inputPath: string,
      originalFileName: string,
      options: PdfExportOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.pdfToRtf(
        inputPath,
        options.ocrLocale ?? 'en-US',
        outputPaths,
        signal,
      );
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}.rtf`,
        contentType: 'text/rtf',
      };
    },

    async moreToPdf(
      inputPath: string,
      originalFileName: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      const ext = extname(originalFileName).toLowerCase().replace(/^\./, '');
      const allowed = ['rtf', 'txt', 'bmp', 'gif', 'tiff', 'tif'] as const;
      const inputExtension = allowed.find((item) => item === ext);
      if (!inputExtension) {
        throw new AppError('UNSUPPORTED_TYPE');
      }
      const filePath = await repository.moreToPdf(inputPath, inputExtension, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}.pdf`,
        contentType: 'application/pdf',
      };
    },

    async ocrPdf(
      inputPath: string,
      originalFileName: string,
      options: OcrPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.ocrPdf(
        inputPath,
        options.ocrLocale,
        options.ocrType,
        outputPaths,
        signal,
      );
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-ocr.pdf`,
        contentType: 'application/pdf',
      };
    },

    async autotagPdf(
      inputPath: string,
      originalFileName: string,
      options: AutotagPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.autotagPdf(
        inputPath,
        options.shiftHeadings,
        outputPaths,
        signal,
      );
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-tagged.pdf`,
        contentType: 'application/pdf',
      };
    },

    async watermarkPdf(
      inputPath: string,
      originalFileName: string,
      options: WatermarkPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const pageCount = await repository.getPageCount(inputPath, signal);
      const filePath = await repository.watermarkPdf(
        inputPath,
        pageCount,
        options,
        outputPaths,
        signal,
      );
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-overlay.pdf`,
        contentType: 'application/pdf',
      };
    },

    async markdownToPdf(
      inputPath: string,
      originalFileName: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      const filePath = await repository.markdownToPdf(inputPath, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}.pdf`,
        contentType: 'application/pdf',
      };
    },

    async stripMetadata(
      inputPath: string,
      originalFileName: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.stripMetadata(inputPath, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-clean.pdf`,
        contentType: 'application/pdf',
      };
    },

    async pdfToLongImage(
      inputPath: string,
      originalFileName: string,
      options: PdfToLongImageOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.pdfToLongImage(inputPath, options, outputPaths, signal);
      const mimeMap = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' } as const;
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-long.${options.format}`,
        contentType: mimeMap[options.format],
      };
    },

    async svgToImage(
      inputPath: string,
      originalFileName: string,
      options: SvgToImageOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      const filePath = await repository.svgToImage(inputPath, options, outputPaths, signal);
      const mimeMap = { png: 'image/png', jpg: 'image/jpeg', pdf: 'application/pdf' } as const;
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}.${options.format}`,
        contentType: mimeMap[options.format],
      };
    },

    async signPdf(
      inputPath: string,
      originalFileName: string,
      options: SignPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const pageCount = await repository.getPageCount(inputPath, signal);
      const filePath = await repository.signPdf(inputPath, pageCount, options, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-signed.pdf`,
        contentType: 'application/pdf',
      };
    },

    async cropPdf(
      inputPath: string,
      originalFileName: string,
      options: CropPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.cropPdf(inputPath, options, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-cropped.pdf`,
        contentType: 'application/pdf',
      };
    },

    async nupPdf(
      inputPath: string,
      originalFileName: string,
      options: NupPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.nupPdf(inputPath, options, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-${options.pagesPerSheet}up.pdf`,
        contentType: 'application/pdf',
      };
    },

    async resizePdf(
      inputPath: string,
      originalFileName: string,
      options: ResizePdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.resizePdf(inputPath, options, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-resized.pdf`,
        contentType: 'application/pdf',
      };
    },

    async flattenPdf(
      inputPath: string,
      originalFileName: string,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.flattenPdf(inputPath, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-flattened.pdf`,
        contentType: 'application/pdf',
      };
    },

    async inspectPdf(inputPath: string, signal: AbortSignal): Promise<PdfInspectionResult> {
      return repository.inspectPdf(inputPath, signal);
    },

    async editMetadata(
      inputPath: string,
      originalFileName: string,
      options: EditMetadataOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.editMetadata(inputPath, options, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-updated.pdf`,
        contentType: 'application/pdf',
      };
    },

    async pagePreview(
      inputPath: string,
      options: PdfPagePreviewOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const pageCount = await repository.getPageCount(inputPath, signal);
      const safePage = Math.min(Math.max(1, options.page), pageCount);
      const filePath = await repository.renderPagePreview(
        inputPath,
        safePage,
        options.dpi,
        outputPaths,
        signal,
      );
      return {
        filePath,
        fileName: `page-${safePage}.png`,
        contentType: 'image/png',
      };
    },

    async redactPdf(
      inputPath: string,
      originalFileName: string,
      options: RedactPdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, inputPath, signal);
      const filePath = await repository.redactPdf(inputPath, options, outputPaths, signal);
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-redacted.pdf`,
        contentType: 'application/pdf',
      };
    },

    async comparePdf(
      firstPath: string,
      secondPath: string,
      originalFileName: string,
      options: ComparePdfOptions,
      outputPaths: ExtraToolsOutputProvider,
      signal: AbortSignal,
    ): Promise<ExtraToolResult> {
      await ensureNotEncrypted(repository, firstPath, signal);
      await ensureNotEncrypted(repository, secondPath, signal);
      const filePath = await repository.comparePdf(
        firstPath,
        secondPath,
        options,
        outputPaths,
        signal,
      );
      return {
        filePath,
        fileName: `${getBaseName(originalFileName)}-diff.pdf`,
        contentType: 'application/pdf',
      };
    },
  };
}

export type ExtraToolsService = ReturnType<typeof createExtraToolsService>;
