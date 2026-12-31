import { createWriteStream } from 'node:fs';
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { PdfToLongImageOptions, SvgToImageOptions, WatermarkPdfOptions } from '@repo/shared';
import PDFDocument from 'pdfkit';
import sharp, { type OverlayOptions } from 'sharp';

import { AppError } from '@/shared/errors/AppError';
import { runBinary } from '@/shared/utils/runBinary';
import type {
  PdfStripMetadataEngine,
  PdfToLongImageEngine,
  PdfWatermarkEngine,
  SvgToImageEngine,
} from '../engine.types';

const QPDF_OK_AND_WARNING_CODES = [0, 3] as const;

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatInlineMarkdown(raw: string): string {
  let out = escapeHtml(raw);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>');
  return out;
}

export function markdownToStyledHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const htmlParts: string[] = [];
  let inCode = false;
  let inList = false;

  const closeList = () => {
    if (inList) {
      htmlParts.push('</ul>');
      inList = false;
    }
  };

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      closeList();
      if (inCode) {
        htmlParts.push('</code></pre>');
        inCode = false;
      } else {
        htmlParts.push('<pre><code>');
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      htmlParts.push(escapeHtml(line));
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    if (trimmed.startsWith('### ')) {
      closeList();
      htmlParts.push(`<h3>${formatInlineMarkdown(trimmed.slice(4))}</h3>`);
    } else if (trimmed.startsWith('## ')) {
      closeList();
      htmlParts.push(`<h2>${formatInlineMarkdown(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith('# ')) {
      closeList();
      htmlParts.push(`<h1>${formatInlineMarkdown(trimmed.slice(2))}</h1>`);
    } else if (/^[-*]\s+/.test(trimmed)) {
      if (!inList) {
        htmlParts.push('<ul>');
        inList = true;
      }
      htmlParts.push(`<li>${formatInlineMarkdown(trimmed.slice(2))}</li>`);
    } else {
      closeList();
      htmlParts.push(`<p>${formatInlineMarkdown(trimmed)}</p>`);
    }
  }

  closeList();
  if (inCode) {
    htmlParts.push('</code></pre>');
  }

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #18181b; line-height: 1.6; max-width: 720px; margin: 40px auto; padding: 0 24px; }
  h1, h2, h3 { line-height: 1.25; margin-top: 1.4em; margin-bottom: 0.5em; }
  h1 { font-size: 2rem; border-bottom: 1px solid #e4e4e7; padding-bottom: 0.3em; }
  p { margin: 0.75em 0; }
  ul { padding-left: 1.5em; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; background: #f4f4f5; padding: 0.15em 0.35em; border-radius: 4px; font-size: 0.9em; }
  pre { background: #f4f4f5; padding: 14px; border-radius: 8px; overflow-x: auto; }
  pre code { background: transparent; padding: 0; }
  a { color: #2563eb; }
</style>
</head>
<body>
${htmlParts.join('\n')}
</body>
</html>`;
}

export function createQpdfWatermarkEngine(): PdfWatermarkEngine {
  return {
    async applyOverlay({
      inputPath,
      outputPath,
      pageCount,
      options,
      signal,
    }: {
      inputPath: string;
      outputPath: string;
      pageCount: number;
      options: WatermarkPdfOptions;
      signal: AbortSignal;
    }): Promise<void> {
      const overlayPath = join(dirname(outputPath), 'overlay.pdf');

      try {
        await new Promise<void>((resolve, reject) => {
          const doc = new PDFDocument({ size: 'A4', margin: 0, autoFirstPage: false });
          const out = createWriteStream(overlayPath);
          doc.pipe(out);
          out.on('finish', resolve);
          out.on('error', reject);
          doc.on('error', reject);

          for (let i = 1; i <= pageCount; i++) {
            doc.addPage({ size: 'A4', margin: 0 });
            const { width, height } = doc.page;

            if (options.watermarkText) {
              doc.save();
              doc.fillOpacity(options.opacity);
              doc.fillColor('#18181b');
              doc.fontSize(48);
              doc.rotate(-35, { origin: [width / 2, height / 2] });
              doc.text(options.watermarkText, 0, height / 2 - 24, {
                width,
                align: 'center',
                lineBreak: false,
              });
              doc.restore();
            }

            if (options.headerText) {
              doc.save();
              doc.fillOpacity(0.8);
              doc.fillColor('#3f3f46');
              doc.fontSize(9);
              doc.text(options.headerText, 36, 20, { width: width - 72, align: 'center' });
              doc.restore();
            }

            const footerParts: string[] = [];
            if (options.footerText) footerParts.push(options.footerText);
            if (options.addPageNumbers) footerParts.push(`Page ${i} of ${pageCount}`);
            if (footerParts.length > 0) {
              doc.save();
              doc.fillOpacity(0.8);
              doc.fillColor('#3f3f46');
              doc.fontSize(9);
              doc.text(footerParts.join('  •  '), 36, height - 28, {
                width: width - 72,
                align: 'center',
              });
              doc.restore();
            }
          }

          doc.end();
        });

        await runBinary('qpdf', [inputPath, '--overlay', overlayPath, '--', outputPath], {
          signal,
          allowedExitCodes: QPDF_OK_AND_WARNING_CODES,
        });
      } finally {
        await rm(overlayPath, { force: true });
      }
    },
  };
}

export function createGhostscriptStripMetadataEngine(): PdfStripMetadataEngine {
  return {
    async strip({ inputPath, outputPath, signal }): Promise<void> {
      const stripPsPath = join(dirname(outputPath), 'strip_meta.ps');
      const stripPostScript = [
        '%!',
        '[ /Title () /Author () /Subject () /Keywords () /Creator () /Producer () /CreationDate () /ModDate () /DOCINFO pdfmark',
        '',
      ].join('\n');
      await writeFile(stripPsPath, stripPostScript, 'utf8');

      try {
        await runBinary(
          'gs',
          [
            '-dSAFER',
            '-dBATCH',
            '-dNOPAUSE',
            '-dQUIET',
            '-sDEVICE=pdfwrite',
            '-dCompatibilityLevel=1.4',
            `-sOutputFile=${outputPath}`,
            inputPath,
            stripPsPath,
          ],
          { signal },
        );
      } finally {
        await rm(stripPsPath, { force: true });
      }
    },
  };
}

function parseTrailingPageNumber(fileName: string): number {
  const match = /-(\d+)\.png$/i.exec(fileName);
  return match?.[1] ? Number.parseInt(match[1], 10) : 0;
}

export function createPdfToLongImageEngine(): PdfToLongImageEngine {
  return {
    async convert({
      inputPath,
      outputPath,
      tempDir,
      options,
      signal,
    }: {
      inputPath: string;
      outputPath: string;
      tempDir: string;
      options: PdfToLongImageOptions;
      signal: AbortSignal;
    }): Promise<void> {
      const prefix = join(tempDir, 'page');
      await runBinary('pdftoppm', ['-png', '-r', String(options.dpi), inputPath, prefix], {
        signal,
      });

      const entries = await readdir(tempDir);
      const pngFiles = entries
        .filter((name) => /^page-\d+\.png$/i.test(name))
        .sort((a, b) => parseTrailingPageNumber(a) - parseTrailingPageNumber(b))
        .map((name) => join(tempDir, name));

      if (pngFiles.length === 0) {
        throw new AppError('CONVERSION_FAILED');
      }

      sharp.concurrency(1);
      sharp.cache(false);

      const metas = await Promise.all(pngFiles.map((file) => sharp(file).metadata()));
      const maxWidth = Math.max(...metas.map((m) => m.width ?? 1));
      const totalHeight = metas.reduce((sum, m) => sum + (m.height ?? 1), 0);

      let offsetY = 0;
      const composites: OverlayOptions[] = [];
      for (let i = 0; i < pngFiles.length; i++) {
        const input = pngFiles[i];
        if (!input) continue;
        composites.push({ input, top: offsetY, left: 0 });
        offsetY += metas[i]?.height ?? 1;
      }

      let canvas = sharp({
        create: {
          width: maxWidth,
          height: totalHeight,
          channels: 4,
          background: { r: 255, g: 255, b: 255, alpha: 1 },
        },
      }).composite(composites);

      switch (options.format) {
        case 'jpg':
          canvas = canvas.flatten({ background: '#ffffff' }).jpeg({ quality: 88 });
          break;
        case 'webp':
          canvas = canvas.webp({ quality: 88 });
          break;
        case 'png':
        default:
          canvas = canvas.png({ compressionLevel: 8 });
          break;
      }

      await canvas.toFile(outputPath);
    },
  };
}

export function createSvgToImageEngine(): SvgToImageEngine {
  return {
    async convert({
      inputPath,
      outputPath,
      options,
      signal,
    }: {
      inputPath: string;
      outputPath: string;
      options: SvgToImageOptions;
      signal: AbortSignal;
    }): Promise<void> {
      if (signal.aborted) {
        throw new AppError('TIMEOUT');
      }

      const rawSvg = await readFile(inputPath, 'utf8');
      if (/<script\b|javascript:|on[a-z]+\s*=/i.test(rawSvg)) {
        throw new AppError('UNSUPPORTED_TYPE');
      }

      sharp.concurrency(1);
      sharp.cache(false);

      const safeWidth = Math.min(4096, Math.max(32, options.width));
      const basePipeline = sharp(Buffer.from(rawSvg, 'utf8'), { density: 150 }).resize({
        width: safeWidth,
      });

      if (options.format === 'png') {
        await basePipeline.png().toFile(outputPath);
        return;
      }

      if (options.format === 'jpg') {
        await basePipeline
          .flatten({ background: '#ffffff' })
          .jpeg({ quality: 90 })
          .toFile(outputPath);
        return;
      }

      const pngBuffer = await basePipeline.png().toBuffer();
      const meta = await sharp(pngBuffer).metadata();
      const pageW = meta.width ?? safeWidth;
      const pageH = meta.height ?? safeWidth;

      await new Promise<void>((resolve, reject) => {
        const doc = new PDFDocument({ size: [pageW, pageH], margin: 0 });
        const out = createWriteStream(outputPath);
        doc.pipe(out);
        out.on('finish', resolve);
        out.on('error', reject);
        doc.on('error', reject);
        doc.image(pngBuffer, 0, 0, { width: pageW, height: pageH });
        doc.end();
      });
    },
  };
}
