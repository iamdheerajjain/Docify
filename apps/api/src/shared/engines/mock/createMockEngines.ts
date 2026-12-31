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
      async convert({ outputDir, format = 'jpg' }) {
        const firstImage = join(outputDir, `page-1.${format}`);
        await writeFile(firstImage, MOCK_JPG_BYTES);
        return [firstImage];
      },
    },
    pdfToText: {
      async extractText({ outputPath }) {
        await writeFile(outputPath, 'Mock extracted PDF text\n', 'utf8');
      },
    },
    extractImages: {
      async extract({ outputDir }) {
        const img = join(outputDir, 'image-000.png');
        await writeFile(img, MOCK_JPG_BYTES);
        return [img];
      },
    },
    imageConverter: {
      async convert({ outputPath }) {
        await writeFile(outputPath, MOCK_JPG_BYTES);
      },
    },
    pdfToPdfa: {
      async convert({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfGrayscale: {
      async convert({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfRepair: {
      async repair({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfLinearize: {
      async linearize({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfProtect: {
      async protect({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfUnlock: {
      async unlock({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfRotate: {
      async rotate({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfLocalCompress: {
      async compress({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfWatermark: {
      async applyOverlay({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfStripMetadata: {
      async strip({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfToLongImage: {
      async convert({ outputPath }) {
        await writeFile(outputPath, MOCK_JPG_BYTES);
      },
    },
    svgToImage: {
      async convert({ outputPath }) {
        await writeFile(outputPath, MOCK_JPG_BYTES);
      },
    },
    pdfSign: {
      async sign({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfCrop: {
      async crop({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfNup: {
      async createNup({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfResize: {
      async resize({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfFlatten: {
      async flatten({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfMetadataInspect: {
      async inspect() {
        return {
          pageCount: 1,
          pdfVersion: '1.4',
          fileSizeBytes: MOCK_PDF_BYTES.length,
          pageSize: '595.28 x 841.89 pts (A4)',
          encrypted: false,
          linearized: false,
          title: '',
          author: '',
          subject: '',
          keywords: '',
          creator: 'Docify Mock',
          producer: 'Docify Mock',
          creationDate: '',
          modDate: '',
          fonts: [],
        };
      },
    },
    pdfEditMetadata: {
      async editMetadata({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfPagePreview: {
      async renderPage({ outputPath }) {
        await writeFile(outputPath, MOCK_JPG_BYTES);
      },
    },
    pdfRedact: {
      async redact({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfCompare: {
      async compare({ outputPath }) {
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
    pdfOcr: {
      async ocr({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfAutotag: {
      async autotag({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
    pdfCompress: {
      async compress({ outputPath }) {
        await writeFile(outputPath, MOCK_PDF_BYTES);
      },
    },
  };
}
