import { pdfExportOptionsSchema, pdfToJpgOptionsSchema } from '@repo/shared';
import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { AppError } from '@/shared/errors/AppError';
import { createJobAbortSignal } from '@/shared/utils/createJobAbortSignal';
import { sendFileAndCleanup } from '@/shared/utils/sendFileAndCleanup';
import type { PdfExportService } from '../services/pdfExport.service';
import type { PdfToJpgService } from '../services/pdfToJpg.service';
import type { PdfToPdfaService } from '../services/pdfToPdfa.service';
import type { PdfExportTarget } from '../types/fromPdf.types';

export function createPdfToJpgController(service: PdfToJpgService): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const abortHandle = createJobAbortSignal(req, res);

    try {
      const workspace = req.workspace;
      if (!workspace) {
        throw new AppError('INTERNAL');
      }

      const files = Array.isArray(req.files) ? req.files : [];
      const firstFile = files[0];
      if (!firstFile) {
        throw new AppError('NO_FILE');
      }

      const parsedOptions = pdfToJpgOptionsSchema.safeParse(req.validatedOptions);
      if (!parsedOptions.success) {
        throw new AppError('INVALID_OPTIONS');
      }

      const result = await service.convertPdf({
        inputPath: firstFile.path,
        options: parsedOptions.data,
        outputPaths: workspace,
        signal: abortHandle.signal,
      });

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

export function createPdfExportController(
  service: PdfExportService,
  target: PdfExportTarget,
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const abortHandle = createJobAbortSignal(req, res);

    try {
      const workspace = req.workspace;
      if (!workspace) {
        throw new AppError('INTERNAL');
      }

      const files = Array.isArray(req.files) ? req.files : [];
      const firstFile = files[0];
      if (!firstFile) {
        throw new AppError('NO_FILE');
      }

      const parsedOptions = pdfExportOptionsSchema.safeParse(req.validatedOptions);
      if (!parsedOptions.success) {
        throw new AppError('INVALID_OPTIONS');
      }

      const result = await service.exportPdf({
        inputPath: firstFile.path,
        originalFileName: firstFile.originalname,
        target,
        options: parsedOptions.data,
        outputPaths: workspace,
        signal: abortHandle.signal,
      });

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

export function createPdfToPdfaController(service: PdfToPdfaService): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const abortHandle = createJobAbortSignal(req, res);

    try {
      const workspace = req.workspace;
      if (!workspace) {
        throw new AppError('INTERNAL');
      }

      const files = Array.isArray(req.files) ? req.files : [];
      const firstFile = files[0];
      if (!firstFile) {
        throw new AppError('NO_FILE');
      }

      const result = await service.convertToPdfa({
        inputPath: firstFile.path,
        originalFileName: firstFile.originalname,
        outputPaths: workspace,
        signal: abortHandle.signal,
      });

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
