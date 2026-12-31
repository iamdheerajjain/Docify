import { getToolDefinition, pdfExportOptionsSchema, pdfToJpgOptionsSchema } from '@repo/shared';
import { Router, type RequestHandler } from 'express';

import { createConcurrencyLimiter } from '@/shared/middleware/concurrencyLimit';
import { createParseOptionsMiddleware } from '@/shared/middleware/parseOptions';
import { createConversionRateLimiter } from '@/shared/middleware/rateLimit';
import { createUploadMiddleware } from '@/shared/middleware/upload';
import { createValidateFileTypeMiddleware } from '@/shared/middleware/validateFileType';
import { attachJobWorkspace } from '@/shared/middleware/workspace';

export interface FromPdfRouterDeps {
  readonly pdfToJpgController: RequestHandler;
  readonly pdfToWordController: RequestHandler;
  readonly pdfToPowerpointController: RequestHandler;
  readonly pdfToExcelController: RequestHandler;
  readonly pdfToPdfaController: RequestHandler;
  readonly rateLimiter?: RequestHandler;
  readonly concurrencyLimiter?: RequestHandler;
}

export function createFromPdfRouter(deps: FromPdfRouterDeps): Router {
  const router = Router();
  const rateLimiter = deps.rateLimiter ?? createConversionRateLimiter();
  const concurrencyLimiter = deps.concurrencyLimiter ?? createConcurrencyLimiter();

  const pdfToJpg = getToolDefinition('pdf-to-jpg');
  const pdfToWord = getToolDefinition('pdf-to-word');
  const pdfToPowerpoint = getToolDefinition('pdf-to-powerpoint');
  const pdfToExcel = getToolDefinition('pdf-to-excel');
  const pdfToPdfa = getToolDefinition('pdf-to-pdfa');

  router.post(
    '/pdf-to-jpg',
    rateLimiter,
    concurrencyLimiter,
    attachJobWorkspace,
    createUploadMiddleware({ minFiles: pdfToJpg.minFiles, maxFiles: pdfToJpg.maxFiles }),
    createValidateFileTypeMiddleware(pdfToJpg.acceptedExtensions),
    createParseOptionsMiddleware(pdfToJpgOptionsSchema),
    deps.pdfToJpgController,
  );

  router.post(
    '/pdf-to-word',
    rateLimiter,
    concurrencyLimiter,
    attachJobWorkspace,
    createUploadMiddleware({ minFiles: pdfToWord.minFiles, maxFiles: pdfToWord.maxFiles }),
    createValidateFileTypeMiddleware(pdfToWord.acceptedExtensions),
    createParseOptionsMiddleware(pdfExportOptionsSchema),
    deps.pdfToWordController,
  );

  router.post(
    '/pdf-to-powerpoint',
    rateLimiter,
    concurrencyLimiter,
    attachJobWorkspace,
    createUploadMiddleware({
      minFiles: pdfToPowerpoint.minFiles,
      maxFiles: pdfToPowerpoint.maxFiles,
    }),
    createValidateFileTypeMiddleware(pdfToPowerpoint.acceptedExtensions),
    createParseOptionsMiddleware(pdfExportOptionsSchema),
    deps.pdfToPowerpointController,
  );

  router.post(
    '/pdf-to-excel',
    rateLimiter,
    concurrencyLimiter,
    attachJobWorkspace,
    createUploadMiddleware({ minFiles: pdfToExcel.minFiles, maxFiles: pdfToExcel.maxFiles }),
    createValidateFileTypeMiddleware(pdfToExcel.acceptedExtensions),
    createParseOptionsMiddleware(pdfExportOptionsSchema),
    deps.pdfToExcelController,
  );

  router.post(
    '/pdf-to-pdfa',
    rateLimiter,
    concurrencyLimiter,
    attachJobWorkspace,
    createUploadMiddleware({ minFiles: pdfToPdfa.minFiles, maxFiles: pdfToPdfa.maxFiles }),
    createValidateFileTypeMiddleware(pdfToPdfa.acceptedExtensions),
    deps.pdfToPdfaController,
  );

  return router;
}
