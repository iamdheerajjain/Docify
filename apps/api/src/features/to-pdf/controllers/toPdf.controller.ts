import { htmlToPdfOptionsSchema, imageToPdfOptionsSchema } from '@repo/shared';
import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { AppError } from '@/shared/errors/AppError';
import { createJobAbortSignal } from '@/shared/utils/createJobAbortSignal';
import { sendFileAndCleanup } from '@/shared/utils/sendFileAndCleanup';
import type { HtmlToPdfService } from '../services/htmlToPdf.service';
import type { ImageToPdfService } from '../services/imageToPdf.service';
import type { OfficeToPdfService } from '../services/officeToPdf.service';

export function createImageToPdfController(service: ImageToPdfService): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const abortHandle = createJobAbortSignal(req, res);

    try {
      const workspace = req.workspace;
      if (!workspace) {
        throw new AppError('INTERNAL');
      }

      const files = Array.isArray(req.files) ? req.files : [];
      const inputPaths = files.map((file) => file.path);

      const parsedOptions = imageToPdfOptionsSchema.safeParse(req.validatedOptions);
      if (!parsedOptions.success) {
        throw new AppError('INVALID_OPTIONS');
      }

      const result = await service.convertImages({
        inputPaths,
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

export function createOfficeToPdfController(service: OfficeToPdfService): RequestHandler {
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

      const result = await service.convertOffice({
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

export function createHtmlToPdfController(service: HtmlToPdfService): RequestHandler {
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

      const parsedOptions = htmlToPdfOptionsSchema.safeParse(req.validatedOptions);
      if (!parsedOptions.success) {
        throw new AppError('INVALID_OPTIONS');
      }

      const result = await service.convertHtml({
        inputPath: firstFile.path,
        originalFileName: firstFile.originalname,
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
