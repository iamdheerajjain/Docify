import { createApp } from '@/app';
import { loadEnv, type AppConfig } from '@/config/env';
import { createAdobeClientProvider } from '@/shared/engines/adobe/adobeClient';
import { createAdobeCompressPdfEngine } from '@/shared/engines/adobe/adobeCompressPdf';
import { createAdobeCreatePdfEngine } from '@/shared/engines/adobe/adobeCreatePdf';
import { createAdobeExportPdfEngine } from '@/shared/engines/adobe/adobeExportPdf';
import { createAdobeHtmlToPdfEngine } from '@/shared/engines/adobe/adobeHtmlToPdf';
import type { EngineRegistry } from '@/shared/engines/engine.types';
import { createGhostscriptPdfaEngine } from '@/shared/engines/ghostscript/ghostscriptEngine';
import { createImageToPdfEngine } from '@/shared/engines/image/imageToPdfEngine';
import { createMockEngines } from '@/shared/engines/mock/createMockEngines';
import { createPopplerPdfToJpgEngine } from '@/shared/engines/poppler/popplerEngine';
import {
  createQpdfInspectEngine,
  createQpdfMergeEngine,
  createQpdfSplitEngine,
} from '@/shared/engines/qpdf/qpdfEngine';
import { createLogger } from '@/shared/logger/logger';
import { cleanupLeftoverWorkspaces } from '@/shared/storage/jobWorkspace';

function createEngines(config: AppConfig): EngineRegistry {
  const mockEngines = createMockEngines();
  if (config.ENGINE_MODE === 'mock') {
    return mockEngines;
  }

  const getAdobeClient = createAdobeClientProvider({
    clientId: config.PDF_SERVICES_CLIENT_ID ?? '',
    clientSecret: config.PDF_SERVICES_CLIENT_SECRET ?? '',
  });

  return {
    ...mockEngines,
    pdfMerge: createQpdfMergeEngine(),
    pdfSplit: createQpdfSplitEngine(),
    pdfInspect: createQpdfInspectEngine(),
    pdfToJpg: createPopplerPdfToJpgEngine(),
    pdfToPdfa: createGhostscriptPdfaEngine(),
    imageToPdf: createImageToPdfEngine(),
    officeToPdf: createAdobeCreatePdfEngine(getAdobeClient),
    htmlToPdf: createAdobeHtmlToPdfEngine(getAdobeClient),
    pdfExport: createAdobeExportPdfEngine(getAdobeClient),
    pdfCompress: createAdobeCompressPdfEngine(getAdobeClient),
  };
}

async function start(): Promise<void> {
  const config = loadEnv();
  const logger = createLogger(config.NODE_ENV);

  const removed = await cleanupLeftoverWorkspaces();
  if (removed > 0) {
    logger.info({ removed }, 'cleaned up leftover job workspaces');
  }

  const engines = createEngines(config);
  const app = createApp({ engines, config, logger });

  const server = app.listen(config.PORT, () => {
    logger.info({ port: config.PORT, engineMode: config.ENGINE_MODE }, 'api listening');
  });

  const shutdown = (signal: string): void => {
    logger.info({ signal }, 'shutting down api');
    server.close((error) => {
      if (error) {
        logger.error({ err: error }, 'error during server close');
        process.exitCode = 1;
        return;
      }
      logger.info('api stopped');
    });
  };

  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
}

void start().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
