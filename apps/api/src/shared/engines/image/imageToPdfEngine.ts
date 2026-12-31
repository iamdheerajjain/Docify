import { createWriteStream } from 'node:fs';
import type { ImageToPdfOptions } from '@repo/shared';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';

import { AppError } from '@/shared/errors/AppError';
import type { ImageToPdfEngine } from '../engine.types';

sharp.concurrency(1);
sharp.cache(false);

const MAX_INPUT_PIXELS = 40_000_000;
const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;
const SMALL_MARGIN_PT = 36;

interface PreparedImage {
  readonly buffer: Buffer;
  readonly width: number;
  readonly height: number;
}

async function prepareImage(inputPath: string): Promise<PreparedImage> {
  try {
    const result = await sharp(inputPath, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 92 })
      .toBuffer({ resolveWithObject: true });

    const { data, info } = result;
    if (info.width <= 0 || info.height <= 0) {
      throw new AppError('CORRUPT_FILE');
    }

    return {
      buffer: data,
      width: info.width,
      height: info.height,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError('CORRUPT_FILE', { cause: error });
  }
}

function getPageDimensions(
  image: PreparedImage,
  options: ImageToPdfOptions,
): { width: number; height: number } {
  if (options.pageSize === 'fit') {
    const margin = options.margin === 'small' ? SMALL_MARGIN_PT : 0;
    const isLandscape =
      options.orientation === 'landscape' ||
      (options.orientation === 'auto' && image.width > image.height);
    const fitsNaturalOrientation = image.width > image.height === isLandscape;

    if (fitsNaturalOrientation) {
      return {
        width: image.width + margin * 2,
        height: image.height + margin * 2,
      };
    }

    const longSide = Math.max(image.width, image.height);
    const shortSide = Math.min(image.width, image.height);
    return isLandscape
      ? { width: longSide + margin * 2, height: shortSide + margin * 2 }
      : { width: shortSide + margin * 2, height: longSide + margin * 2 };
  }

  const isLandscape =
    options.orientation === 'landscape' ||
    (options.orientation === 'auto' && image.width > image.height);

  return isLandscape
    ? { width: A4_HEIGHT_PT, height: A4_WIDTH_PT }
    : { width: A4_WIDTH_PT, height: A4_HEIGHT_PT };
}

export function createImageToPdfEngine(): ImageToPdfEngine {
  return {
    async convert({ inputPaths, outputPath, options, signal }): Promise<void> {
      const firstPath = inputPaths[0];
      if (!firstPath) {
        throw new AppError('NO_FILE');
      }

      const margin = options.margin === 'small' ? SMALL_MARGIN_PT : 0;

      await new Promise<void>((resolve, reject) => {
        const doc = new PDFDocument({ autoFirstPage: false });
        const output = createWriteStream(outputPath);
        let settled = false;

        const fail = (error: unknown): void => {
          if (settled) {
            return;
          }
          settled = true;
          doc.end();
          output.destroy();
          reject(error);
        };

        const onAbort = (): void => {
          fail(new AppError('TIMEOUT'));
        };

        const cleanupSignal = (): void => {
          signal.removeEventListener('abort', onAbort);
        };

        if (signal.aborted) {
          onAbort();
          return;
        }

        signal.addEventListener('abort', onAbort, { once: true });

        output.once('finish', () => {
          cleanupSignal();
          if (!settled) {
            settled = true;
            resolve();
          }
        });

        output.once('error', (error) => {
          cleanupSignal();
          fail(new AppError('CONVERSION_FAILED', { cause: error }));
        });

        doc.once('error', (error) => {
          cleanupSignal();
          fail(new AppError('CONVERSION_FAILED', { cause: error }));
        });

        doc.pipe(output);

        const renderPages = async (): Promise<void> => {
          for (const inputPath of inputPaths) {
            if (signal.aborted) {
              throw new AppError('TIMEOUT');
            }

            const image = await prepareImage(inputPath);
            const page = getPageDimensions(image, options);
            const drawWidth = Math.max(1, page.width - margin * 2);
            const drawHeight = Math.max(1, page.height - margin * 2);

            doc.addPage({ size: [page.width, page.height], margin: 0 });
            doc.image(image.buffer, margin, margin, {
              fit: [drawWidth, drawHeight],
              align: 'center',
              valign: 'center',
            });
          }
          doc.end();
        };

        void renderPages().catch((error: unknown) => {
          cleanupSignal();
          fail(error);
        });
      });
    },
  };
}
