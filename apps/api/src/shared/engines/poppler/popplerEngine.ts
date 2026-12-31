import { readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import type { PdfImageFormat } from '@repo/shared';
import sharp from 'sharp';

import { AppError } from '@/shared/errors/AppError';
import { runBinary } from '@/shared/utils/runBinary';
import type { ExtractImagesEngine, PdfToJpgEngine, PdfToTextEngine } from '../engine.types';

function parseTrailingPageNumber(fileName: string): number {
  const match = /-(\d+)\.(jpg|png|tif|tiff|webp)$/i.exec(fileName);
  return match?.[1] ? Number.parseInt(match[1], 10) : 0;
}

function getPopplerFlagAndPattern(format: PdfImageFormat): {
  flag: '-jpeg' | '-png' | '-tiff';
  pattern: RegExp;
} {
  switch (format) {
    case 'png':
      return { flag: '-png', pattern: /^page-\d+\.png$/i };
    case 'tiff':
      return { flag: '-tiff', pattern: /^page-\d+\.tiff?$/i };
    case 'webp':
      // Render lossless PNG with Poppler, then encode to WebP via sharp.
      return { flag: '-png', pattern: /^page-\d+\.png$/i };
    case 'jpg':
    default:
      return { flag: '-jpeg', pattern: /^page-\d+\.jpg$/i };
  }
}

export function createPopplerPdfToJpgEngine(): PdfToJpgEngine {
  return {
    async convert({
      inputPath,
      outputDir,
      dpi,
      format = 'jpg',
      signal,
    }): Promise<readonly string[]> {
      const prefix = join(outputDir, 'page');
      const { flag, pattern } = getPopplerFlagAndPattern(format);
      await runBinary('pdftoppm', [flag, '-r', String(dpi), inputPath, prefix], {
        signal,
      });

      const entries = await readdir(outputDir);
      const renderedFiles = entries
        .filter((name) => pattern.test(name))
        .sort((a, b) => parseTrailingPageNumber(a) - parseTrailingPageNumber(b))
        .map((name) => join(outputDir, name));

      if (renderedFiles.length === 0) {
        throw new AppError('CONVERSION_FAILED');
      }

      if (format !== 'webp') {
        return renderedFiles;
      }

      sharp.concurrency(1);
      sharp.cache(false);
      const webpFiles: string[] = [];
      for (let index = 0; index < renderedFiles.length; index++) {
        const sourcePath = renderedFiles[index];
        if (!sourcePath) continue;
        const targetPath = join(outputDir, `page-${index + 1}.webp`);
        await sharp(sourcePath).webp({ quality: 85 }).toFile(targetPath);
        await rm(sourcePath, { force: true });
        webpFiles.push(targetPath);
      }

      return webpFiles;
    },
  };
}

export function createPopplerPdfToTextEngine(): PdfToTextEngine {
  return {
    async extractText({ inputPath, outputPath, layout, signal }): Promise<void> {
      const args =
        layout === 'layout' ? ['-layout', inputPath, outputPath] : [inputPath, outputPath];
      await runBinary('pdftotext', args, { signal });
    },
  };
}

export function createPopplerExtractImagesEngine(): ExtractImagesEngine {
  return {
    async extract({ inputPath, outputDir, signal }): Promise<readonly string[]> {
      const prefix = join(outputDir, 'image');
      await runBinary('pdfimages', ['-png', inputPath, prefix], { signal });

      const entries = await readdir(outputDir);
      const imageFiles = entries
        .filter((name) => /^image-\d+\.png$/i.test(name))
        .sort()
        .map((name) => join(outputDir, name));

      if (imageFiles.length === 0) {
        throw new AppError('NO_IMAGES_FOUND');
      }

      return imageFiles;
    },
  };
}
