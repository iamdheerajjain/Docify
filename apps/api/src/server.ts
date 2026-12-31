import { createApp } from '@/app';
import { loadEnv, type AppConfig } from '@/config/env';
import { createAdobeAutotagPdfEngine } from '@/shared/engines/adobe/adobeAutotagPdf';
import { createAdobeClientProvider } from '@/shared/engines/adobe/adobeClient';
import { createAdobeCompressPdfEngine } from '@/shared/engines/adobe/adobeCompressPdf';
import { createAdobeCreatePdfEngine } from '@/shared/engines/adobe/adobeCreatePdf';
import { createAdobeExportPdfEngine } from '@/shared/engines/adobe/adobeExportPdf';
import { createAdobeHtmlToPdfEngine } from '@/shared/engines/adobe/adobeHtmlToPdf';
import { createAdobeOcrPdfEngine } from '@/shared/engines/adobe/adobeOcrPdf';
import type { EngineRegistry } from '@/shared/engines/engine.types';
import {
  createGhostscriptGrayscaleEngine,
  createGhostscriptLocalCompressEngine,
  createGhostscriptPdfaEngine,
} from '@/shared/engines/ghostscript/ghostscriptEngine';
import { createImageConverterEngine } from '@/shared/engines/image/imageConverterEngine';
import { createImageToPdfEngine } from '@/shared/engines/image/imageToPdfEngine';
import {
  createGhostscriptStripMetadataEngine,
  createPdfToLongImageEngine,
  createQpdfWatermarkEngine,
  createSvgToImageEngine,
} from '@/shared/engines/light/lightToolsEngine';
import {
  createComparePdfEngine,
  createCropPdfEngine,
  createEditMetadataEngine,
  createFlattenPdfEngine,
  createNupPdfEngine,
  createPdfMetadataInspectEngine,
  createPdfPagePreviewEngine,
  createRedactPdfEngine,
  createResizePdfEngine,
  createSignPdfEngine,
} from '@/shared/engines/pdf-utils/pdfUtilsEngine';
import { createMockEngines } from '@/shared/engines/mock/createMockEngines';
import {
  createPopplerExtractImagesEngine,
  createPopplerPdfToJpgEngine,
  createPopplerPdfToTextEngine,
} from '@/shared/engines/poppler/popplerEngine';
import {
  createQpdfInspectEngine,
  createQpdfLinearizeEngine,
  createQpdfMergeEngine,
  createQpdfProtectEngine,
  createQpdfRepairEngine,
  createQpdfRotateEngine,
  createQpdfSplitEngine,
  createQpdfUnlockEngine,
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
    pdfToText: createPopplerPdfToTextEngine(),
    extractImages: createPopplerExtractImagesEngine(),
    imageConverter: createImageConverterEngine(),
    pdfToPdfa: createGhostscriptPdfaEngine(),
    pdfGrayscale: createGhostscriptGrayscaleEngine(),
    pdfRepair: createQpdfRepairEngine(),
    pdfLinearize: createQpdfLinearizeEngine(),
    pdfProtect: createQpdfProtectEngine(),
    pdfUnlock: createQpdfUnlockEngine(),
    pdfRotate: createQpdfRotateEngine(),
    pdfLocalCompress: createGhostscriptLocalCompressEngine(),
    pdfWatermark: createQpdfWatermarkEngine(),
    pdfStripMetadata: createGhostscriptStripMetadataEngine(),
    pdfToLongImage: createPdfToLongImageEngine(),
    svgToImage: createSvgToImageEngine(),
    pdfSign: createSignPdfEngine(),
    pdfCrop: createCropPdfEngine(),
    pdfNup: createNupPdfEngine(),
    pdfResize: createResizePdfEngine(),
    pdfFlatten: createFlattenPdfEngine(),
    pdfMetadataInspect: createPdfMetadataInspectEngine(),
    pdfEditMetadata: createEditMetadataEngine(),
    pdfPagePreview: createPdfPagePreviewEngine(),
    pdfRedact: createRedactPdfEngine(),
    pdfCompare: createComparePdfEngine(),
    imageToPdf: createImageToPdfEngine(),
    officeToPdf: createAdobeCreatePdfEngine(getAdobeClient),
    htmlToPdf: createAdobeHtmlToPdfEngine(getAdobeClient),
    pdfExport: createAdobeExportPdfEngine(getAdobeClient),
    pdfOcr: createAdobeOcrPdfEngine(getAdobeClient),
    pdfAutotag: createAdobeAutotagPdfEngine(getAdobeClient),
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
