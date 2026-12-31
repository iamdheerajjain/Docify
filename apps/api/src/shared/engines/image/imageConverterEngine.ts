import sharp from 'sharp';

import type { ImageConverterEngine } from '../engine.types';

export function createImageConverterEngine(): ImageConverterEngine {
  return {
    async convert({ inputPath, outputPath, options, signal }): Promise<void> {
      if (signal.aborted) {
        throw new Error('aborted');
      }
      sharp.concurrency(1);
      sharp.cache(false);

      let pipeline = sharp(inputPath).rotate();
      if (options.maxWidth) {
        pipeline = pipeline.resize({ width: options.maxWidth, withoutEnlargement: true });
      }

      switch (options.format) {
        case 'jpg':
          pipeline = pipeline.flatten({ background: '#ffffff' }).jpeg({ quality: options.quality });
          break;
        case 'png':
          pipeline = pipeline.png({ compressionLevel: 9 });
          break;
        case 'webp':
          pipeline = pipeline.webp({ quality: options.quality });
          break;
        case 'avif':
          pipeline = pipeline.avif({ quality: options.quality });
          break;
        case 'tiff':
          pipeline = pipeline.tiff({ quality: options.quality });
          break;
      }

      await pipeline.toFile(outputPath);
    },
  };
}
