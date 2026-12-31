import { getToolDefinition } from '@repo/shared';
import { Router, type RequestHandler } from 'express';

import { createConcurrencyLimiter } from '@/shared/middleware/concurrencyLimit';
import { createConversionRateLimiter } from '@/shared/middleware/rateLimit';
import { createUploadMiddleware } from '@/shared/middleware/upload';
import { createValidateFileTypeMiddleware } from '@/shared/middleware/validateFileType';
import { attachJobWorkspace } from '@/shared/middleware/workspace';

export interface MergePdfRouterDeps {
  readonly controller: RequestHandler;
  readonly rateLimiter?: RequestHandler;
  readonly concurrencyLimiter?: RequestHandler;
}

export function createMergePdfRouter(deps: MergePdfRouterDeps): Router {
  const router = Router();
  const tool = getToolDefinition('merge-pdf');

  router.post(
    '/',
    deps.rateLimiter ?? createConversionRateLimiter(),
    deps.concurrencyLimiter ?? createConcurrencyLimiter(),
    attachJobWorkspace,
    createUploadMiddleware({ minFiles: tool.minFiles, maxFiles: tool.maxFiles }),
    createValidateFileTypeMiddleware(tool.acceptedExtensions),
    deps.controller,
  );

  return router;
}
