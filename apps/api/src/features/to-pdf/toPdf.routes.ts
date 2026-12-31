import { getToolDefinition, htmlToPdfOptionsSchema, imageToPdfOptionsSchema } from '@repo/shared';
import { Router, type RequestHandler } from 'express';

import { createConcurrencyLimiter } from '@/shared/middleware/concurrencyLimit';
import { createParseOptionsMiddleware } from '@/shared/middleware/parseOptions';
import { createConversionRateLimiter } from '@/shared/middleware/rateLimit';
import { createUploadMiddleware } from '@/shared/middleware/upload';
import { createValidateFileTypeMiddleware } from '@/shared/middleware/validateFileType';
import { attachJobWorkspace } from '@/shared/middleware/workspace';

export interface ToPdfRouterDeps {
  readonly imageToPdfController: RequestHandler;
  readonly wordToPdfController: RequestHandler;
  readonly powerpointToPdfController: RequestHandler;
  readonly excelToPdfController: RequestHandler;
  readonly htmlToPdfController: RequestHandler;
  readonly rateLimiter?: RequestHandler;
  readonly concurrencyLimiter?: RequestHandler;
}

export function createToPdfRouter(deps: ToPdfRouterDeps): Router {
  const router = Router();
  const rateLimiter = deps.rateLimiter ?? createConversionRateLimiter();
  const concurrencyLimiter = deps.concurrencyLimiter ?? createConcurrencyLimiter();

  const jpgToPdf = getToolDefinition('jpg-to-pdf');
  const wordToPdf = getToolDefinition('word-to-pdf');
  const powerpointToPdf = getToolDefinition('powerpoint-to-pdf');
  const excelToPdf = getToolDefinition('excel-to-pdf');
  const htmlToPdf = getToolDefinition('html-to-pdf');

  router.post(
    '/jpg-to-pdf',
    rateLimiter,
    concurrencyLimiter,
    attachJobWorkspace,
    createUploadMiddleware({ minFiles: jpgToPdf.minFiles, maxFiles: jpgToPdf.maxFiles }),
    createValidateFileTypeMiddleware(jpgToPdf.acceptedExtensions),
    createParseOptionsMiddleware(imageToPdfOptionsSchema),
    deps.imageToPdfController,
  );

  router.post(
    '/word-to-pdf',
    rateLimiter,
    concurrencyLimiter,
    attachJobWorkspace,
    createUploadMiddleware({ minFiles: wordToPdf.minFiles, maxFiles: wordToPdf.maxFiles }),
    createValidateFileTypeMiddleware(wordToPdf.acceptedExtensions),
    deps.wordToPdfController,
  );

  router.post(
    '/powerpoint-to-pdf',
    rateLimiter,
    concurrencyLimiter,
    attachJobWorkspace,
    createUploadMiddleware({
      minFiles: powerpointToPdf.minFiles,
      maxFiles: powerpointToPdf.maxFiles,
    }),
    createValidateFileTypeMiddleware(powerpointToPdf.acceptedExtensions),
    deps.powerpointToPdfController,
  );

  router.post(
    '/excel-to-pdf',
    rateLimiter,
    concurrencyLimiter,
    attachJobWorkspace,
    createUploadMiddleware({ minFiles: excelToPdf.minFiles, maxFiles: excelToPdf.maxFiles }),
    createValidateFileTypeMiddleware(excelToPdf.acceptedExtensions),
    deps.excelToPdfController,
  );

  router.post(
    '/html-to-pdf',
    rateLimiter,
    concurrencyLimiter,
    attachJobWorkspace,
    createUploadMiddleware({ minFiles: htmlToPdf.minFiles, maxFiles: htmlToPdf.maxFiles }),
    createValidateFileTypeMiddleware(htmlToPdf.acceptedExtensions),
    createParseOptionsMiddleware(htmlToPdfOptionsSchema),
    deps.htmlToPdfController,
  );

  return router;
}
