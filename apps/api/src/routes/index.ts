import { Router } from 'express';

import { createCompressPdfFeature } from '@/features/compress-pdf';
import { createExtraToolsFeature } from '@/features/extra-tools';
import { createFromPdfFeature } from '@/features/from-pdf';
import { createHealthRouter } from '@/features/health';
import { createMergePdfFeature } from '@/features/merge-pdf';
import { createSplitPdfFeature } from '@/features/split-pdf';
import { createToPdfFeature } from '@/features/to-pdf';
import type { EngineRegistry } from '@/shared/engines/engine.types';
import { createConcurrencyLimiter } from '@/shared/middleware/concurrencyLimit';
import { createConversionRateLimiter } from '@/shared/middleware/rateLimit';

export function createApiRouter(engines: EngineRegistry): Router {
  const router = Router();
  const rateLimiter = createConversionRateLimiter();
  const concurrencyLimiter = createConcurrencyLimiter();

  router.use('/health', createHealthRouter());
  router.use(
    '/merge-pdf',
    createMergePdfFeature({
      engines,
      rateLimiter,
      concurrencyLimiter,
    }),
  );
  router.use(
    '/split-pdf',
    createSplitPdfFeature({
      engines,
      rateLimiter,
      concurrencyLimiter,
    }),
  );
  router.use(
    '/to-pdf',
    createToPdfFeature({
      engines,
      rateLimiter,
      concurrencyLimiter,
    }),
  );
  router.use(
    '/from-pdf',
    createFromPdfFeature({
      engines,
      rateLimiter,
      concurrencyLimiter,
    }),
  );
  router.use(
    '/compress-pdf',
    createCompressPdfFeature({
      engines,
      rateLimiter,
      concurrencyLimiter,
    }),
  );
  router.use(
    '/tools',
    createExtraToolsFeature({
      engines,
      rateLimiter,
      concurrencyLimiter,
    }),
  );

  return router;
}
