import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import {
  AutotagPDFJob,
  AutotagPDFParams,
  AutotagPDFResult,
  MimeType,
  type Asset,
  type PDFServices,
} from '@adobe/pdfservices-node-sdk';

import type { PdfAutotagEngine } from '../engine.types';
import { safeDeleteAsset, withAdobeRetry } from './adobeErrors';

export function createAdobeAutotagPdfEngine(getClient: () => PDFServices): PdfAutotagEngine {
  return {
    async autotag({ inputPath, outputPath, shiftHeadings, signal }): Promise<void> {
      const pdfServices = getClient();
      const params = new AutotagPDFParams({
        generateReport: false,
        shiftHeadings,
      });

      await withAdobeRetry(async () => {
        let inputAsset: Asset | null = null;
        let resultAsset: Asset | null = null;
        const readStream = createReadStream(inputPath);

        try {
          inputAsset = await pdfServices.upload({ readStream, mimeType: MimeType.PDF });
          const job = new AutotagPDFJob({ inputAsset, params });
          const pollingURL = await pdfServices.submit({ job });
          const response = await pdfServices.getJobResult({
            pollingURL,
            resultType: AutotagPDFResult,
          });
          resultAsset = response.result?.taggedPDF ?? null;
          if (!resultAsset) {
            throw new Error('Adobe AutotagPDF returned no tagged PDF asset.');
          }
          const streamAsset = await pdfServices.getContent({ asset: resultAsset });
          await pipeline(streamAsset.readStream, createWriteStream(outputPath), { signal });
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
