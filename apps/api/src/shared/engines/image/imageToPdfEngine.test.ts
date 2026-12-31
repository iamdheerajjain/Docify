import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { createImageToPdfEngine } from './imageToPdfEngine';

describe('imageToPdfEngine', () => {
  it('converts png and webp images into a valid PDF file', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'docify-img-test-'));
    try {
      const pngPath = join(dir, 'a.png');
      const webpPath = join(dir, 'b.webp');
      const outputPath = join(dir, 'out.pdf');

      const pngBuffer = await sharp({
        create: {
          width: 40,
          height: 20,
          channels: 4,
          background: { r: 30, g: 80, b: 160, alpha: 0.5 },
        },
      })
        .png()
        .toBuffer();

      const webpBuffer = await sharp({
        create: { width: 20, height: 40, channels: 3, background: { r: 200, g: 200, b: 200 } },
      })
        .webp()
        .toBuffer();

      await writeFile(pngPath, pngBuffer);
      await writeFile(webpPath, webpBuffer);

      const engine = createImageToPdfEngine();
      await engine.convert({
        inputPaths: [pngPath, webpPath],
        outputPath,
        options: { pageSize: 'a4', orientation: 'auto', margin: 'small' },
        signal: new AbortController().signal,
      });

      const pdfBytes = await readFile(outputPath);
      expect(pdfBytes.subarray(0, 5).toString('ascii')).toBe('%PDF-');
      expect(pdfBytes.length).toBeGreaterThan(200);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
