import type { RequestHandler, Router } from 'express';

import {
  createPdfExportController,
  createPdfToJpgController,
  createPdfToPdfaController,
} from './controllers/fromPdf.controller';
import { createFromPdfRouter } from './fromPdf.routes';
import {
  createPdfExportRepository,
  type PdfExportRepositoryDeps,
} from './repositories/pdfExport.repository';
import {
  createPdfToJpgRepository,
  type PdfToJpgRepositoryDeps,
} from './repositories/pdfToJpg.repository';
import {
  createPdfToPdfaRepository,
  type PdfToPdfaRepositoryDeps,
} from './repositories/pdfToPdfa.repository';
import { createPdfExportService } from './services/pdfExport.service';
import { createPdfToJpgService } from './services/pdfToJpg.service';
import { createPdfToPdfaService } from './services/pdfToPdfa.service';

export interface CreateFromPdfFeatureOptions {
  readonly engines: PdfToJpgRepositoryDeps & PdfExportRepositoryDeps & PdfToPdfaRepositoryDeps;
  readonly rateLimiter?: RequestHandler;
  readonly concurrencyLimiter?: RequestHandler;
}

export function createFromPdfFeature(options: CreateFromPdfFeatureOptions): Router {
  const jpgRepo = createPdfToJpgRepository(options.engines);
  const exportRepo = createPdfExportRepository(options.engines);
  const pdfaRepo = createPdfToPdfaRepository(options.engines);
  const exportService = createPdfExportService(exportRepo);

  const pdfToJpgController = createPdfToJpgController(createPdfToJpgService(jpgRepo));
  const pdfToWordController = createPdfExportController(exportService, 'docx');
  const pdfToPowerpointController = createPdfExportController(exportService, 'pptx');
  const pdfToExcelController = createPdfExportController(exportService, 'xlsx');
  const pdfToPdfaController = createPdfToPdfaController(createPdfToPdfaService(pdfaRepo));

  return createFromPdfRouter({
    pdfToJpgController,
    pdfToWordController,
    pdfToPowerpointController,
    pdfToExcelController,
    pdfToPdfaController,
    ...(options.rateLimiter ? { rateLimiter: options.rateLimiter } : {}),
    ...(options.concurrencyLimiter ? { concurrencyLimiter: options.concurrencyLimiter } : {}),
  });
}
