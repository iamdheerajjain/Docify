import type { NextFunction, Request, RequestHandler, Response } from 'express';

import { AppError } from '@/shared/errors/AppError';
import { createJobAbortSignal } from '@/shared/utils/createJobAbortSignal';
import { sendFileAndCleanup } from '@/shared/utils/sendFileAndCleanup';
import type { MergePdfService } from '../services/mergePdf.service';

export function createMergePdfController(service: MergePdfService): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const abortHandle = createJobAbortSignal(req, res);

    try {
      const workspace = req.workspace;
      if (!workspace) {
        throw new AppError('INTERNAL');
      }

      const files = Array.isArray(req.files) ? req.files : [];
      const inputPaths = files.map((file) => file.path);

      const result = await service.mergePdfs({
        inputPaths,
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
