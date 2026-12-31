import { createReadStream, createWriteStream } from 'node:fs';
import { copyFile } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import {
  CompressPDFJob,
  CompressPDFParams,
  CompressPDFResult,
  CompressionLevel,
  MimeType,
  ServiceApiError,
  type Asset,
  type PDFServices,
} from '@adobe/pdfservices-node-sdk';
import type { CompressPdfOptions } from '@repo/shared';

import type { PdfCompressEngine } from '../engine.types';
import { safeDeleteAsset, withAdobeRetry } from './adobeErrors';

const COMPRESSION_LEVEL_MAP: Readonly<Record<CompressPdfOptions['level'], CompressionLevel>> = {
  low: CompressionLevel.LOW,
  medium: CompressionLevel.MEDIUM,
  high: CompressionLevel.HIGH,
};

function isAlreadyCompressedError(error: unknown): boolean {
  return error instanceof ServiceApiError && error.errorCode === 'PDF_ALREADY_COMPRESSED';
}

export function createAdobeCompressPdfEngine(getClient: () => PDFServices): PdfCompressEngine {
  return {
    async compress({ inputPath, outputPath, level, signal }): Promise<void> {
      const pdfServices = getClient();
      const params = new CompressPDFParams({
        compressionLevel: COMPRESSION_LEVEL_MAP[level],
      });

      await withAdobeRetry(async () => {
        let inputAsset: Asset | null = null;
        let resultAsset: Asset | null = null;
        const readStream = createReadStream(inputPath);

        try {
          inputAsset = await pdfServices.upload({ readStream, mimeType: MimeType.PDF });
          const job = new CompressPDFJob({ inputAsset, params });
          const pollingURL = await pdfServices.submit({ job });
          const response = await pdfServices.getJobResult({
            pollingURL,
            resultType: CompressPDFResult,
          });
          resultAsset = response.result?.asset ?? null;
          if (!resultAsset) {
            throw new Error('Adobe CompressPDF returned no result asset.');
          }
          const streamAsset = await pdfServices.getContent({ asset: resultAsset });
          await pipeline(streamAsset.readStream, createWriteStream(outputPath), { signal });
        } catch (error) {
          if (isAlreadyCompressedError(error)) {
            await copyFile(inputPath, outputPath);
            return;
          }
          throw error;
        } finally {
          readStream.destroy();
          await Promise.all([
            safeDeleteAsset(pdfServices, inputAsset),
            safeDeleteAsset(pdfServices, resultAsset),
          ]);
        }
      }, signal);
    },
  };
}
