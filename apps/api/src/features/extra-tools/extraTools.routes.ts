import {
  autotagPdfOptionsSchema,
  comparePdfOptionsSchema,
  cropPdfOptionsSchema,
  editMetadataOptionsSchema,
  getToolDefinition,
  imageConverterOptionsSchema,
  nupPdfOptionsSchema,
  ocrPdfOptionsSchema,
  organizePagesOptionsSchema,
  pdfExportOptionsSchema,
  pdfPagePreviewOptionsSchema,
  pdfToLongImageOptionsSchema,
  pdfToTextOptionsSchema,
  protectPdfOptionsSchema,
  redactPdfOptionsSchema,
  resizePdfOptionsSchema,
  rotatePdfOptionsSchema,
  signPdfOptionsSchema,
  svgToImageOptionsSchema,
  unlockPdfOptionsSchema,
  watermarkPdfOptionsSchema,
} from '@repo/shared';
import { Router, type RequestHandler } from 'express';
import type { ZodType } from 'zod';

import { createConcurrencyLimiter } from '@/shared/middleware/concurrencyLimit';
import { createParseOptionsMiddleware } from '@/shared/middleware/parseOptions';
import { createConversionRateLimiter } from '@/shared/middleware/rateLimit';
import { createUploadMiddleware } from '@/shared/middleware/upload';
import { createValidateFileTypeMiddleware } from '@/shared/middleware/validateFileType';
import { attachJobWorkspace } from '@/shared/middleware/workspace';
import type { createExtraToolsControllers } from './controllers/extraTools.controller';

export interface ExtraToolsRouterDeps {
  readonly controllers: ReturnType<typeof createExtraToolsControllers>;
  readonly rateLimiter?: RequestHandler;
  readonly concurrencyLimiter?: RequestHandler;
}

export function createExtraToolsRouter(deps: ExtraToolsRouterDeps): Router {
  const router = Router();
  const rateLimiter = deps.rateLimiter ?? createConversionRateLimiter();
  const concurrencyLimiter = deps.concurrencyLimiter ?? createConcurrencyLimiter();

  const register = (
    slug: Parameters<typeof getToolDefinition>[0],
    handler: RequestHandler,
    schema?: ZodType,
  ) => {
    const tool = getToolDefinition(slug);
    const chain: RequestHandler[] = [
      rateLimiter,
      concurrencyLimiter,
      attachJobWorkspace,
      createUploadMiddleware({ minFiles: tool.minFiles, maxFiles: tool.maxFiles }),
      createValidateFileTypeMiddleware(tool.acceptedExtensions),
    ];
    if (schema) {
      chain.push(createParseOptionsMiddleware(schema));
    }
    chain.push(handler);
    router.post(`/${slug}`, ...chain);
  };

  register('pdf-to-text', deps.controllers.pdfToText, pdfToTextOptionsSchema);
  register('extract-images', deps.controllers.extractImages);
  register('image-converter', deps.controllers.convertImages, imageConverterOptionsSchema);
  register('grayscale-pdf', deps.controllers.grayscalePdf);
  register('repair-pdf', deps.controllers.repairPdf);
  register('linearize-pdf', deps.controllers.linearizePdf);
  register('protect-pdf', deps.controllers.protectPdf, protectPdfOptionsSchema);
  register('unlock-pdf', deps.controllers.unlockPdf, unlockPdfOptionsSchema);
  register('rotate-pdf', deps.controllers.rotatePdf, rotatePdfOptionsSchema);
  register('organize-pages', deps.controllers.organizePages, organizePagesOptionsSchema);
  register('pdf-to-rtf', deps.controllers.pdfToRtf, pdfExportOptionsSchema);
  register('more-to-pdf', deps.controllers.moreToPdf);
  register('ocr-pdf', deps.controllers.ocrPdf, ocrPdfOptionsSchema);
  register('autotag-pdf', deps.controllers.autotagPdf, autotagPdfOptionsSchema);
  register('watermark-pdf', deps.controllers.watermarkPdf, watermarkPdfOptionsSchema);
  register('markdown-to-pdf', deps.controllers.markdownToPdf);
  register('strip-metadata', deps.controllers.stripMetadata);
  register('pdf-to-long-image', deps.controllers.pdfToLongImage, pdfToLongImageOptionsSchema);
  register('svg-to-image', deps.controllers.svgToImage, svgToImageOptionsSchema);
  register('sign-pdf', deps.controllers.signPdf, signPdfOptionsSchema);
  register('crop-pdf', deps.controllers.cropPdf, cropPdfOptionsSchema);
  register('nup-pdf', deps.controllers.nupPdf, nupPdfOptionsSchema);
  register('resize-pdf', deps.controllers.resizePdf, resizePdfOptionsSchema);
  register('flatten-pdf', deps.controllers.flattenPdf);
  register('inspect-pdf', deps.controllers.inspectPdf);
  register('redact-pdf', deps.controllers.redactPdf, redactPdfOptionsSchema);
  register('compare-pdf', deps.controllers.comparePdf, comparePdfOptionsSchema);

  const registerPdfHelper = (routePath: string, handler: RequestHandler, schema?: ZodType) => {
    const chain: RequestHandler[] = [
      rateLimiter,
      concurrencyLimiter,
      attachJobWorkspace,
      createUploadMiddleware({ minFiles: 1, maxFiles: 1 }),
      createValidateFileTypeMiddleware(['pdf']),
    ];
    if (schema) {
      chain.push(createParseOptionsMiddleware(schema));
    }
    chain.push(handler);
    router.post(`/${routePath}`, ...chain);
  };

  registerPdfHelper('edit-metadata', deps.controllers.editMetadata, editMetadataOptionsSchema);
  registerPdfHelper('pdf-page-preview', deps.controllers.pagePreview, pdfPagePreviewOptionsSchema);

  return router;
}
