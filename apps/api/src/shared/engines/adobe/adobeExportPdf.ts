import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import {
  ExportOCRLocale,
  ExportPDFJob,
  ExportPDFParams,
  ExportPDFResult,
  ExportPDFTargetFormat,
  MimeType,
  type Asset,
  type PDFServices,
} from '@adobe/pdfservices-node-sdk';

import type { PdfExportEngine } from '../engine.types';
import { safeDeleteAsset, withAdobeRetry } from './adobeErrors';

const TARGET_FORMAT_MAP: Readonly<Record<'docx' | 'pptx' | 'xlsx' | 'rtf', ExportPDFTargetFormat>> =
  {
    docx: ExportPDFTargetFormat.DOCX,
    pptx: ExportPDFTargetFormat.PPTX,
    xlsx: ExportPDFTargetFormat.XLSX,
    rtf: ExportPDFTargetFormat.RTF,
  };

const OCR_LOCALE_MAP: Readonly<Record<string, ExportOCRLocale>> = {
  'en-US': ExportOCRLocale.EN_US,
  'en-GB': ExportOCRLocale.EN_GB,
  'fr-FR': ExportOCRLocale.FR_FR,
  'de-DE': ExportOCRLocale.DE_DE,
  'es-ES': ExportOCRLocale.ES_ES,
  'it-IT': ExportOCRLocale.IT_IT,
  'pt-BR': ExportOCRLocale.PT_BR,
  'nl-NL': ExportOCRLocale.NL_NL,
  'sv-SE': ExportOCRLocale.SV_SE,
  'da-DK': ExportOCRLocale.DA_DK,
  'fi-FI': ExportOCRLocale.FI_FI,
  'nb-NO': ExportOCRLocale.NB_NO,
  'pl-PL': ExportOCRLocale.PL_PL,
  'cs-CZ': ExportOCRLocale.CS_CZ,
  'hu-HU': ExportOCRLocale.HU_HU,
  'ro-RO': ExportOCRLocale.RO_RO,
  'ru-RU': ExportOCRLocale.RU_RU,
  'tr-TR': ExportOCRLocale.TR_TR,
  'ja-JP': ExportOCRLocale.JA_JP,
  'ko-KR': ExportOCRLocale.KO_KR,
  'zh-CN': ExportOCRLocale.ZH_CN,
  'zh-TW': ExportOCRLocale.ZH_HANT,
  'zh-Hant': ExportOCRLocale.ZH_HANT,
};

function resolveOcrLocale(locale: string): ExportOCRLocale {
  return OCR_LOCALE_MAP[locale] ?? ExportOCRLocale.EN_US;
}

export function createAdobeExportPdfEngine(getClient: () => PDFServices): PdfExportEngine {
  return {
    async exportPdf({ inputPath, outputPath, target, ocrLocale, signal }): Promise<void> {
      const pdfServices = getClient();
      const params = new ExportPDFParams({
        targetFormat: TARGET_FORMAT_MAP[target],
        ocrLocale: resolveOcrLocale(ocrLocale),
      });

      await withAdobeRetry(async () => {
        let inputAsset: Asset | null = null;
        let resultAsset: Asset | null = null;
        const readStream = createReadStream(inputPath);

        try {
          inputAsset = await pdfServices.upload({ readStream, mimeType: MimeType.PDF });
          const job = new ExportPDFJob({ inputAsset, params });
          const pollingURL = await pdfServices.submit({ job });
          const response = await pdfServices.getJobResult({
            pollingURL,
            resultType: ExportPDFResult,
          });
          resultAsset = response.result?.asset ?? null;
          if (!resultAsset) {
            throw new Error('Adobe ExportPDF returned no result asset.');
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
