import type { RequestHandler, Router } from 'express';

import {
  createHtmlToPdfController,
  createImageToPdfController,
  createOfficeToPdfController,
} from './controllers/toPdf.controller';
import {
  createHtmlToPdfRepository,
  type HtmlToPdfRepositoryDeps,
} from './repositories/htmlToPdf.repository';
import {
  createImageToPdfRepository,
  type ImageToPdfRepositoryDeps,
} from './repositories/imageToPdf.repository';
import {
  createOfficeToPdfRepository,
  type OfficeToPdfRepositoryDeps,
} from './repositories/officeToPdf.repository';
import { createHtmlToPdfService } from './services/htmlToPdf.service';
import { createImageToPdfService } from './services/imageToPdf.service';
import { createOfficeToPdfService } from './services/officeToPdf.service';
import { createToPdfRouter } from './toPdf.routes';

export interface CreateToPdfFeatureOptions {
  readonly engines: ImageToPdfRepositoryDeps & OfficeToPdfRepositoryDeps & HtmlToPdfRepositoryDeps;
  readonly rateLimiter?: RequestHandler;
  readonly concurrencyLimiter?: RequestHandler;
}

export function createToPdfFeature(options: CreateToPdfFeatureOptions): Router {
  const imageRepo = createImageToPdfRepository(options.engines);
  const officeRepo = createOfficeToPdfRepository(options.engines);
  const htmlRepo = createHtmlToPdfRepository(options.engines);

  const imageToPdfController = createImageToPdfController(createImageToPdfService(imageRepo));
  const wordToPdfController = createOfficeToPdfController(
    createOfficeToPdfService(officeRepo, 'word-to-pdf'),
  );
  const powerpointToPdfController = createOfficeToPdfController(
    createOfficeToPdfService(officeRepo, 'powerpoint-to-pdf'),
  );
  const excelToPdfController = createOfficeToPdfController(
    createOfficeToPdfService(officeRepo, 'excel-to-pdf'),
  );
  const htmlToPdfController = createHtmlToPdfController(createHtmlToPdfService(htmlRepo));

  return createToPdfRouter({
    imageToPdfController,
    wordToPdfController,
    powerpointToPdfController,
    excelToPdfController,
    htmlToPdfController,
    ...(options.rateLimiter ? { rateLimiter: options.rateLimiter } : {}),
    ...(options.concurrencyLimiter ? { concurrencyLimiter: options.concurrencyLimiter } : {}),
  });
}
