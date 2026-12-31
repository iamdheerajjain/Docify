import type { RequestHandler, Router } from 'express';

import { createMergePdfController } from './controllers/mergePdf.controller';
import { createMergePdfRouter } from './mergePdf.routes';
import {
  createMergePdfRepository,
  type MergePdfRepositoryDeps,
} from './repositories/mergePdf.repository';
import { createMergePdfService } from './services/mergePdf.service';

export interface CreateMergePdfFeatureOptions {
  readonly engines: MergePdfRepositoryDeps;
  readonly rateLimiter?: RequestHandler;
  readonly concurrencyLimiter?: RequestHandler;
}

export function createMergePdfFeature(options: CreateMergePdfFeatureOptions): Router {
  const repository = createMergePdfRepository(options.engines);
  const service = createMergePdfService(repository);
  const controller = createMergePdfController(service);

  return createMergePdfRouter({
    controller,
    ...(options.rateLimiter ? { rateLimiter: options.rateLimiter } : {}),
    ...(options.concurrencyLimiter ? { concurrencyLimiter: options.concurrencyLimiter } : {}),
  });
}
