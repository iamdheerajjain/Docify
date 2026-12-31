import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import {
  MimeType,
  OCRJob,
  OCRParams,
  OCRResult,
  OCRSupportedLocale,
  OCRSupportedType,
  type Asset,
  type PDFServices,
} from '@adobe/pdfservices-node-sdk';

import type { PdfOcrEngine } from '../engine.types';
import { safeDeleteAsset, withAdobeRetry } from './adobeErrors';

const OCR_LOCALE_MAP: Readonly<Record<string, OCRSupportedLocale>> = {
  'en-US': OCRSupportedLocale.EN_US,
  'en-GB': OCRSupportedLocale.EN_GB,
  'fr-FR': OCRSupportedLocale.FR_FR,
  'de-DE': OCRSupportedLocale.DE_DE,
  'es-ES': OCRSupportedLocale.ES_ES,
  'it-IT': OCRSupportedLocale.IT_IT,
  'pt-BR': OCRSupportedLocale.PT_BR,
  'nl-NL': OCRSupportedLocale.NL_NL,
  'sv-SE': OCRSupportedLocale.SV_SE,
  'da-DK': OCRSupportedLocale.DA_DK,
  'fi-FI': OCRSupportedLocale.FI_FI,
  'nb-NO': OCRSupportedLocale.NB_NO,
  'pl-PL': OCRSupportedLocale.PL_PL,
  'cs-CZ': OCRSupportedLocale.CS_CZ,
  'hu-HU': OCRSupportedLocale.HU_HU,
  'ro-RO': OCRSupportedLocale.RO_RO,
  'ru-RU': OCRSupportedLocale.RU_RU,
  'tr-TR': OCRSupportedLocale.TR_TR,
  'ja-JP': OCRSupportedLocale.JA_JP,
  'ko-KR': OCRSupportedLocale.KO_KR,
  'zh-CN': OCRSupportedLocale.ZH_CN,
  'zh-TW': OCRSupportedLocale.ZH_HK,
};

export function createAdobeOcrPdfEngine(getClient: () => PDFServices): PdfOcrEngine {
  return {
    async ocr({ inputPath, outputPath, ocrLocale, ocrType, signal }): Promise<void> {
      const pdfServices = getClient();
      const params = new OCRParams({
        ocrLocale: OCR_LOCALE_MAP[ocrLocale] ?? OCRSupportedLocale.EN_US,
        ocrType:
          ocrType === 'searchable_image_exact'
            ? OCRSupportedType.SEARCHABLE_IMAGE_EXACT
            : OCRSupportedType.SEARCHABLE_IMAGE,
      });

      await withAdobeRetry(async () => {
        let inputAsset: Asset | null = null;
        let resultAsset: Asset | null = null;
        const readStream = createReadStream(inputPath);

        try {
          inputAsset = await pdfServices.upload({ readStream, mimeType: MimeType.PDF });
          const job = new OCRJob({ inputAsset, params });
          const pollingURL = await pdfServices.submit({ job });
          const response = await pdfServices.getJobResult({
            pollingURL,
            resultType: OCRResult,
          });
          resultAsset = response.result?.asset ?? null;
          if (!resultAsset) {
            throw new Error('Adobe OCR returned no result asset.');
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
