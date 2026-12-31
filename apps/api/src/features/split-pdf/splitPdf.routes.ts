import { getToolDefinition, splitPdfOptionsSchema } from '@repo/shared';
import { Router, type RequestHandler } from 'express';

import { createConcurrencyLimiter } from '@/shared/middleware/concurrencyLimit';
import { createParseOptionsMiddleware } from '@/shared/middleware/parseOptions';
import { createConversionRateLimiter } from '@/shared/middleware/rateLimit';
import { createUploadMiddleware } from '@/shared/middleware/upload';
import { createValidateFileTypeMiddleware } from '@/shared/middleware/validateFileType';
import { attachJobWorkspace } from '@/shared/middleware/workspace';

export interface SplitPdfRouterDeps {
  readonly controller: RequestHandler;
  readonly rateLimiter?: RequestHandler;
  readonly concurrencyLimiter?: RequestHandler;
}

export function createSplitPdfRouter(deps: SplitPdfRouterDeps): Router {
  const router = Router();
  const tool = getToolDefinition('split-pdf');

  router.post(
    '/',
    deps.rateLimiter ?? createConversionRateLimiter(),
    deps.concurrencyLimiter ?? createConcurrencyLimiter(),
    attachJobWorkspace,
    createUploadMiddleware({ minFiles: tool.minFiles, maxFiles: tool.maxFiles }),
    createValidateFileTypeMiddleware(tool.acceptedExtensions),
    createParseOptionsMiddleware(splitPdfOptionsSchema),
    deps.controller,
  );

  return router;
}
