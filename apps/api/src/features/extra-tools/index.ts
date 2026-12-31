import type { RequestHandler, Router } from 'express';

import { createExtraToolsControllers } from './controllers/extraTools.controller';
import { createExtraToolsRouter } from './extraTools.routes';
import {
  createExtraToolsRepository,
  type ExtraToolsRepositoryDeps,
} from './repositories/extraTools.repository';
import { createExtraToolsService } from './services/extraTools.service';

export interface CreateExtraToolsFeatureOptions {
  readonly engines: ExtraToolsRepositoryDeps;
  readonly rateLimiter?: RequestHandler;
  readonly concurrencyLimiter?: RequestHandler;
}

export function createExtraToolsFeature(options: CreateExtraToolsFeatureOptions): Router {
  const repository = createExtraToolsRepository(options.engines);
  const service = createExtraToolsService(repository);
  const controllers = createExtraToolsControllers(service);

  return createExtraToolsRouter({
    controllers,
    ...(options.rateLimiter ? { rateLimiter: options.rateLimiter } : {}),
    ...(options.concurrencyLimiter ? { concurrencyLimiter: options.concurrencyLimiter } : {}),
  });
}
