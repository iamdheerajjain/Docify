import { createReadStream, createWriteStream } from 'node:fs';
import { rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import {
  HTMLToPDFJob,
  HTMLToPDFParams,
  HTMLToPDFResult,
  MimeType,
  PageLayout,
  type Asset,
  type PDFServices,
} from '@adobe/pdfservices-node-sdk';
import type { HtmlToPdfOptions } from '@repo/shared';

import { createZipArchive } from '@/shared/utils/createZip';
import type { HtmlToPdfEngine } from '../engine.types';
import { safeDeleteAsset, withAdobeRetry } from './adobeErrors';
import { validateHtmlZip } from './validateHtmlZip';

const PAGE_LAYOUT_BY_SIZE: Readonly<
  Record<HtmlToPdfOptions['pageSize'], { pageWidth: number; pageHeight: number }>
> = {
  a4: { pageWidth: 8.27, pageHeight: 11.69 },
  letter: { pageWidth: 8.5, pageHeight: 11 },
};

export function createAdobeHtmlToPdfEngine(getClient: () => PDFServices): HtmlToPdfEngine {
  return {
    async convert({ inputPath, inputExtension, outputPath, options, signal }): Promise<void> {
      let zipToUpload = inputPath;
      let createdTempZip = false;

      if (inputExtension === 'zip') {
        await validateHtmlZip(inputPath);
      } else {
        zipToUpload = join(dirname(outputPath), `${randomUUID()}-html.zip`);
        createdTempZip = true;
        await createZipArchive([{ filePath: inputPath, name: 'index.html' }], zipToUpload, signal);
      }

      const pdfServices = getClient();
      const dimensions = PAGE_LAYOUT_BY_SIZE[options.pageSize];
      const params = new HTMLToPDFParams({
        pageLayout: new PageLayout(dimensions),
      });

      try {
        await withAdobeRetry(async () => {
          let inputAsset: Asset | null = null;
          let resultAsset: Asset | null = null;
          const readStream = createReadStream(zipToUpload);

          try {
            inputAsset = await pdfServices.upload({ readStream, mimeType: MimeType.ZIP });
            const job = new HTMLToPDFJob({ inputAsset, params });
            const pollingURL = await pdfServices.submit({ job });
            const response = await pdfServices.getJobResult({
              pollingURL,
              resultType: HTMLToPDFResult,
            });
            resultAsset = response.result?.asset ?? null;
            if (!resultAsset) {
              throw new Error('Adobe HTMLToPDF returned no result asset.');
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
      } finally {
        if (createdTempZip) {
          await rm(zipToUpload, { force: true });
        }
      }
    },
  };
}
