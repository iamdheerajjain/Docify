import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';

import type { AppConfig } from '@/config/env';
import { createApiRouter } from '@/routes';
import type { EngineRegistry } from '@/shared/engines/engine.types';
import type { AppLogger } from '@/shared/logger/logger';
import { createErrorHandler } from '@/shared/middleware/errorHandler';
import { notFound } from '@/shared/middleware/notFound';
import { requestId } from '@/shared/middleware/requestId';

export interface AppDependencies {
  readonly engines: EngineRegistry;
  readonly config: AppConfig;
  readonly logger: AppLogger;
}

export function createApp(dependencies: AppDependencies): Express {
  const { config, logger } = dependencies;
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(requestId);
  app.use(helmet());
  app.use(
    cors({
      origin: config.WEB_ORIGIN,
      exposedHeaders: ['Content-Disposition', 'X-Request-Id'],
    }),
  );
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) =>
        'requestId' in req && typeof req.requestId === 'string' ? req.requestId : 'unknown',
      serializers: {
        req: (req: { method?: string; url?: string; id?: unknown }) => ({
          id: req.id,
          method: req.method,
          url: req.url,
        }),
        res: (res: { statusCode?: number }) => ({
          statusCode: res.statusCode,
        }),
      },
    }),
  );

  app.use('/api/v1', createApiRouter(dependencies.engines));

  app.use(notFound);
  app.use(createErrorHandler(logger));

  return app;
}
