import type {
  AutotagPdfOptions,
  ComparePdfOptions,
  CropPdfOptions,
  EditMetadataOptions,
  ImageConverterOptions,
  NupPdfOptions,
  OcrPdfOptions,
  OrganizePagesOptions,
  PdfExportOptions,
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
import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { AppError } from '@/shared/errors/AppError';
import { createJobAbortSignal } from '@/shared/utils/createJobAbortSignal';
import { sendFileAndCleanup } from '@/shared/utils/sendFileAndCleanup';
import type { ExtraToolResult, ExtraToolsService } from '../services/extraTools.service';

function requireWorkspace(req: Request): NonNullable<Request['workspace']> {
  if (!req.workspace) {
    throw new AppError('INTERNAL');
  }
  return req.workspace;
}

function requireFirstFile(req: Request): Express.Multer.File {
  const files = Array.isArray(req.files) ? req.files : [];
  const first = files[0];
  if (!first) {
    throw new AppError('NO_FILE');
  }
  return first;
}

function wrapSingle(
  run: (
    req: Request,
    file: Express.Multer.File,
    workspace: NonNullable<Request['workspace']>,
    signal: AbortSignal,
  ) => Promise<ExtraToolResult>,
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const abortHandle = createJobAbortSignal(req, res);
    try {
      const workspace = requireWorkspace(req);
      const file = requireFirstFile(req);
      const result = await run(req, file, workspace, abortHandle.signal);
      await sendFileAndCleanup(res, {
        filePath: result.filePath,
        fileName: result.fileName,
        contentType: result.contentType,
        workspace,
      });
    } catch (error) {
      next(error);
    } finally {
      abortHandle.dispose();
    }
  };
}

export function createExtraToolsControllers(service: ExtraToolsService) {
  return {
    pdfToText: wrapSingle((req, file, workspace, signal) =>
      service.pdfToText(
        file.path,
        file.originalname,
        (req.validatedOptions as PdfToTextOptions) ?? { layout: 'layout' },
        workspace,
        signal,
      ),
    ),
    extractImages: wrapSingle((_req, file, workspace, signal) =>
      service.extractImages(file.path, file.originalname, workspace, signal),
    ),
    convertImages: (async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      const abortHandle = createJobAbortSignal(req, res);
      try {
        const workspace = requireWorkspace(req);
        const files = Array.isArray(req.files) ? req.files : [];
        if (files.length === 0) {
          throw new AppError('NO_FILE');
        }
        const options = (req.validatedOptions as ImageConverterOptions) ?? {
          format: 'webp',
          quality: 85,
        };
        const result = await service.convertImages(files, options, workspace, abortHandle.signal);
        await sendFileAndCleanup(res, {
          filePath: result.filePath,
          fileName: result.fileName,
          contentType: result.contentType,
          workspace,
        });
      } catch (error) {
        next(error);
      } finally {
        abortHandle.dispose();
      }
    }) satisfies RequestHandler,
    grayscalePdf: wrapSingle((_req, file, workspace, signal) =>
      service.grayscalePdf(file.path, file.originalname, workspace, signal),
    ),
    repairPdf: wrapSingle((_req, file, workspace, signal) =>
      service.repairPdf(file.path, file.originalname, workspace, signal),
    ),
    linearizePdf: wrapSingle((_req, file, workspace, signal) =>
      service.linearizePdf(file.path, file.originalname, workspace, signal),
    ),
    protectPdf: wrapSingle((req, file, workspace, signal) =>
      service.protectPdf(
        file.path,
        file.originalname,
        req.validatedOptions as ProtectPdfOptions,
        workspace,
        signal,
      ),
    ),
    unlockPdf: wrapSingle((req, file, workspace, signal) =>
      service.unlockPdf(
        file.path,
        file.originalname,
        req.validatedOptions as UnlockPdfOptions,
        workspace,
        signal,
      ),
    ),
    rotatePdf: wrapSingle((req, file, workspace, signal) =>
      service.rotatePdf(
        file.path,
        file.originalname,
        (req.validatedOptions as RotatePdfOptions) ?? { angle: 90, ranges: '' },
        workspace,
        signal,
      ),
    ),
    organizePages: wrapSingle((req, file, workspace, signal) =>
      service.organizePages(
        file.path,
        file.originalname,
        req.validatedOptions as OrganizePagesOptions,
        workspace,
        signal,
      ),
    ),
    pdfToRtf: wrapSingle((req, file, workspace, signal) =>
      service.pdfToRtf(
        file.path,
        file.originalname,
        (req.validatedOptions as PdfExportOptions) ?? { ocrLocale: 'en-US' },
        workspace,
        signal,
      ),
    ),
    moreToPdf: wrapSingle((_req, file, workspace, signal) =>
      service.moreToPdf(file.path, file.originalname, workspace, signal),
    ),
    ocrPdf: wrapSingle((req, file, workspace, signal) =>
      service.ocrPdf(
        file.path,
        file.originalname,
        (req.validatedOptions as OcrPdfOptions) ?? {
          ocrLocale: 'en-US',
          ocrType: 'searchable_image',
        },
        workspace,
        signal,
      ),
    ),
    autotagPdf: wrapSingle((req, file, workspace, signal) =>
      service.autotagPdf(
        file.path,
        file.originalname,
        (req.validatedOptions as AutotagPdfOptions) ?? { shiftHeadings: false },
        workspace,
        signal,
      ),
    ),
    watermarkPdf: wrapSingle((req, file, workspace, signal) =>
      service.watermarkPdf(
        file.path,
        file.originalname,
        req.validatedOptions as WatermarkPdfOptions,
        workspace,
        signal,
      ),
    ),
    markdownToPdf: wrapSingle((_req, file, workspace, signal) =>
      service.markdownToPdf(file.path, file.originalname, workspace, signal),
    ),
    stripMetadata: wrapSingle((_req, file, workspace, signal) =>
      service.stripMetadata(file.path, file.originalname, workspace, signal),
    ),
    pdfToLongImage: wrapSingle((req, file, workspace, signal) =>
      service.pdfToLongImage(
        file.path,
        file.originalname,
        (req.validatedOptions as PdfToLongImageOptions) ?? { format: 'png', dpi: 96 },
        workspace,
        signal,
      ),
    ),
    svgToImage: wrapSingle((req, file, workspace, signal) =>
      service.svgToImage(
        file.path,
        file.originalname,
        (req.validatedOptions as SvgToImageOptions) ?? { format: 'png', width: 1024 },
        workspace,
        signal,
      ),
    ),
    signPdf: wrapSingle((req, file, workspace, signal) =>
      service.signPdf(
        file.path,
        file.originalname,
        req.validatedOptions as SignPdfOptions,
        workspace,
        signal,
      ),
    ),
    cropPdf: wrapSingle((req, file, workspace, signal) =>
      service.cropPdf(
        file.path,
        file.originalname,
        (req.validatedOptions as CropPdfOptions) ?? { top: 36, right: 36, bottom: 36, left: 36 },
        workspace,
        signal,
      ),
    ),
    nupPdf: wrapSingle((req, file, workspace, signal) =>
      service.nupPdf(
        file.path,
        file.originalname,
        (req.validatedOptions as NupPdfOptions) ?? {
          pagesPerSheet: 2,
          orientation: 'landscape',
          margin: 18,
          dpi: 150,
        },
        workspace,
        signal,
      ),
    ),
    resizePdf: wrapSingle((req, file, workspace, signal) =>
      service.resizePdf(
        file.path,
        file.originalname,
        (req.validatedOptions as ResizePdfOptions) ?? {
          pageSize: 'a4',
          orientation: 'portrait',
        },
        workspace,
        signal,
      ),
    ),
    flattenPdf: wrapSingle((_req, file, workspace, signal) =>
      service.flattenPdf(file.path, file.originalname, workspace, signal),
    ),
    inspectPdf: (async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      const abortHandle = createJobAbortSignal(req, res);
      try {
        const workspace = requireWorkspace(req);
        const file = requireFirstFile(req);
        const result = await service.inspectPdf(file.path, abortHandle.signal);
        res.json(result);
        await workspace.cleanup();
      } catch (error) {
        next(error);
      } finally {
        abortHandle.dispose();
      }
    }) satisfies RequestHandler,
    editMetadata: wrapSingle((req, file, workspace, signal) =>
      service.editMetadata(
        file.path,
        file.originalname,
        (req.validatedOptions as EditMetadataOptions) ?? {
          title: '',
          author: '',
          subject: '',
          keywords: '',
        },
        workspace,
        signal,
      ),
    ),
    pagePreview: wrapSingle((req, file, workspace, signal) =>
      service.pagePreview(
        file.path,
        (req.validatedOptions as PdfPagePreviewOptions) ?? { page: 1, dpi: 96 },
        workspace,
        signal,
      ),
    ),
    redactPdf: wrapSingle((req, file, workspace, signal) =>
      service.redactPdf(
        file.path,
        file.originalname,
        req.validatedOptions as RedactPdfOptions,
        workspace,
        signal,
      ),
    ),
    comparePdf: (async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      const abortHandle = createJobAbortSignal(req, res);
      try {
        const workspace = requireWorkspace(req);
        const files = Array.isArray(req.files) ? req.files : [];
        const first = files[0];
        const second = files[1];
        if (!first || !second) {
          throw new AppError('NO_FILE');
        }
        const options = (req.validatedOptions as ComparePdfOptions) ?? { dpi: 96, threshold: 20 };
        const result = await service.comparePdf(
          first.path,
          second.path,
          first.originalname,
          options,
          workspace,
          abortHandle.signal,
        );
        await sendFileAndCleanup(res, {
          filePath: result.filePath,
          fileName: result.fileName,
          contentType: result.contentType,
          workspace,
        });
      } catch (error) {
        next(error);
      } finally {
        abortHandle.dispose();
      }
    }) satisfies RequestHandler,
  };
}
