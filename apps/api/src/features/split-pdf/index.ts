import type { RequestHandler, Router } from 'express';

import { createSplitPdfController } from './controllers/splitPdf.controller';
import {
  createSplitPdfRepository,
  type SplitPdfRepositoryDeps,
} from './repositories/splitPdf.repository';
import { createSplitPdfService } from './services/splitPdf.service';
import { createSplitPdfRouter } from './splitPdf.routes';

export interface CreateSplitPdfFeatureOptions {
  readonly engines: SplitPdfRepositoryDeps;
  readonly rateLimiter?: RequestHandler;
  readonly concurrencyLimiter?: RequestHandler;
}

export function createSplitPdfFeature(options: CreateSplitPdfFeatureOptions): Router {
  const repository = createSplitPdfRepository(options.engines);
  const service = createSplitPdfService(repository);
  const controller = createSplitPdfController(service);

  return createSplitPdfRouter({
    controller,
    ...(options.rateLimiter ? { rateLimiter: options.rateLimiter } : {}),
    ...(options.concurrencyLimiter ? { concurrencyLimiter: options.concurrencyLimiter } : {}),
  });
}
