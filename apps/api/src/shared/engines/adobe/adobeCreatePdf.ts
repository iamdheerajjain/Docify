import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import {
  CreatePDFJob,
  CreatePDFResult,
  MimeType,
  type Asset,
  type PDFServices,
} from '@adobe/pdfservices-node-sdk';

import type { OfficeToPdfEngine } from '../engine.types';
import { safeDeleteAsset, withAdobeRetry } from './adobeErrors';

const OFFICE_MIME_TYPES: Readonly<
  Record<
    | 'doc'
    | 'docx'
    | 'ppt'
    | 'pptx'
    | 'xls'
    | 'xlsx'
    | 'rtf'
    | 'txt'
    | 'bmp'
    | 'gif'
    | 'tiff'
    | 'tif',
    MimeType
  >
> = {
  doc: MimeType.DOC,
  docx: MimeType.DOCX,
  ppt: MimeType.PPT,
  pptx: MimeType.PPTX,
  xls: MimeType.XLS,
  xlsx: MimeType.XLSX,
  rtf: MimeType.RTF,
  txt: MimeType.TXT,
  bmp: MimeType.BMP,
  gif: MimeType.GIF,
  tiff: MimeType.TIFF,
  tif: MimeType.TIFF,
};

export function createAdobeCreatePdfEngine(getClient: () => PDFServices): OfficeToPdfEngine {
  return {
    async convert({ inputPath, inputExtension, outputPath, signal }): Promise<void> {
      const pdfServices = getClient();
      const mimeType = OFFICE_MIME_TYPES[inputExtension];

      await withAdobeRetry(async () => {
        let inputAsset: Asset | null = null;
        let resultAsset: Asset | null = null;
        const readStream = createReadStream(inputPath);

        try {
          inputAsset = await pdfServices.upload({ readStream, mimeType });
          const job = new CreatePDFJob({ inputAsset });
          const pollingURL = await pdfServices.submit({ job });
          const response = await pdfServices.getJobResult({
            pollingURL,
            resultType: CreatePDFResult,
          });
          resultAsset = response.result?.asset ?? null;
          if (!resultAsset) {
            throw new Error('Adobe CreatePDF returned no result asset.');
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
