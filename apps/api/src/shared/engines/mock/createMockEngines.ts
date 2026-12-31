import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { EngineRegistry } from '../engine.types';

const MOCK_PDF_BYTES = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n', 'ascii');
const MOCK_JPG_BYTES = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const MOCK_ZIP_BYTES = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x00, 0x00, 0x00, 0x00]);

export function createMockEngines(): EngineRegistry {
  return {
    pdfMerge: {
      async merge({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfSplit: {
      async extractRanges({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
      async splitAll({ outputDir }) {
        const firstPage = join(outputDir, 'page-1.pdf');
        await writeFile(firstPage, MOCK_PDF_BYTES);
        return [firstPage];
      },
    },
    pdfInspect: {
      async getPageCount() {
        return 1;
      },
      async isEncrypted() {
        return false;
      },
    },
    pdfToJpg: {
      async convert({ outputDir }) {
        const firstImage = join(outputDir, 'page-1.jpg');
        await writeFile(firstImage, MOCK_JPG_BYTES);
        return [firstImage];
      },
    },
    pdfToPdfa: {
      async convert({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    imageToPdf: {
      async convert({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    officeToPdf: {
      async convert({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    htmlToPdf: {
      async convert({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfExport: {
      async exportPdf({ outputPath }) {
        await writeFile(outputPath, MOCK_ZIP_BYTES);
      },
    },
    pdfCompress: {
      async compress({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
  };
}
