import type { RequestHandler, Router } from 'express';

import { createCompressPdfRouter } from './compressPdf.routes';
import { createCompressPdfController } from './controllers/compressPdf.controller';
import {
  createCompressPdfRepository,
  type CompressPdfRepositoryDeps,
} from './repositories/compressPdf.repository';
import { createCompressPdfService } from './services/compressPdf.service';

export interface CreateCompressPdfFeatureOptions {
  readonly engines: CompressPdfRepositoryDeps;
  readonly rateLimiter?: RequestHandler;
  readonly concurrencyLimiter?: RequestHandler;
}

export function createCompressPdfFeature(options: CreateCompressPdfFeatureOptions): Router {
  const repository = createCompressPdfRepository(options.engines);
  const service = createCompressPdfService(repository);
  const controller = createCompressPdfController(service);

  return createCompressPdfRouter({
    controller,
    ...(options.rateLimiter ? { rateLimiter: options.rateLimiter } : {}),
    ...(options.concurrencyLimiter ? { concurrencyLimiter: options.concurrencyLimiter } : {}),
  });
}
