import { createWriteStream } from 'node:fs';
import { mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type {
  ComparePdfOptions,
  CropPdfOptions,
  EditMetadataOptions,
  NupPdfOptions,
  PdfInspectionResult,
  RedactPdfOptions,
  ResizePdfOptions,
  SignPdfOptions,
} from '@repo/shared';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';

import { AppError } from '@/shared/errors/AppError';
import { runBinary } from '@/shared/utils/runBinary';
import type {
  PdfCompareEngine,
  PdfCropEngine,
  PdfEditMetadataEngine,
  PdfFlattenEngine,
  PdfMetadataInspectEngine,
  PdfNupEngine,
  PdfPagePreviewEngine,
  PdfRedactEngine,
  PdfResizeEngine,
  PdfSignEngine,
} from '../engine.types';

const QPDF_OK_AND_WARNING_CODES = [0, 3] as const;

const PAGE_SIZES_PT: Readonly<
  Record<'a4' | 'letter' | 'legal' | 'a3' | 'a5', readonly [number, number]>
> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  legal: [612, 1008],
  a3: [841.89, 1190.55],
  a5: [419.53, 595.28],
};

function escapePdfMarkString(raw: string): string {
  return raw
    .replaceAll('\\', '\\\\')
    .replaceAll('(', '\\(')
    .replaceAll(')', '\\)')
    .replaceAll('\r', ' ')
    .replaceAll('\n', ' ');
}

function parsePdfInfoOutput(stdout: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const line of stdout.split(/\r?\n/)) {
    const sepIndex = line.indexOf(':');
    if (sepIndex <= 0) continue;
    const key = line.slice(0, sepIndex).trim().toLowerCase();
    const value = line.slice(sepIndex + 1).trim();
    if (key) {
      map[key] = value;
    }
  }
  return map;
}

function parsePageSizePts(rawSize: string | undefined): readonly [number, number] {
  if (!rawSize) return [595.28, 841.89];
  const match = /([\d.]+)\s*x\s*([\d.]+)\s*pts/i.exec(rawSize);
  if (!match || !match[1] || !match[2]) return [595.28, 841.89];
  const width = Number.parseFloat(match[1]);
  const height = Number.parseFloat(match[2]);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return [595.28, 841.89];
  }
  return [width, height];
}

function decodeDataUrl(dataUrl: string): Buffer {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx < 0) {
    throw new AppError('INVALID_OPTIONS');
  }
  return Buffer.from(dataUrl.slice(commaIdx + 1), 'base64');
}

async function renderPdfPagesToPng(
  inputPath: string,
  outDir: string,
  dpi: number,
  signal: AbortSignal,
): Promise<readonly string[]> {
  await mkdir(outDir, { recursive: true });
  const prefix = join(outDir, 'page');
  await runBinary('pdftoppm', ['-png', '-r', String(dpi), inputPath, prefix], { signal });
  const entries = (await readdir(outDir))
    .filter((name) => name.startsWith('page-') && name.endsWith('.png'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (entries.length === 0) {
    throw new AppError('CONVERSION_FAILED');
  }
  return entries.map((name) => join(outDir, name));
}

export function createSignPdfEngine(): PdfSignEngine {
  return {
    async sign({
      inputPath,
      outputPath,
      pageCount,
      options,
      signal,
    }: {
      inputPath: string;
      outputPath: string;
      pageCount: number;
      options: SignPdfOptions;
      signal: AbortSignal;
    }): Promise<void> {
      const overlayPath = join(dirname(outputPath), 'sign-overlay.pdf');
      const sigBuffer =
        options.mode !== 'type' && options.signatureDataUrl
          ? await sharp(decodeDataUrl(options.signatureDataUrl)).png().toBuffer()
          : null;

      try {
        const info = await runBinary('pdfinfo', [inputPath], { signal });
        const meta = parsePdfInfoOutput(info.stdout);
        const [pageWidth, pageHeight] = parsePageSizePts(meta['page size']);

        const targetPages = new Set<number>();
        if (options.page === 'all') {
          for (let i = 1; i <= pageCount; i++) targetPages.add(i);
        } else if (options.page === 'first') {
          targetPages.add(1);
        } else if (options.page === 'custom' && options.customPage) {
          targetPages.add(Math.min(Math.max(1, options.customPage), pageCount));
        } else {
          targetPages.add(pageCount);
        }

        const boxWidth = Math.min(options.width, Math.max(60, pageWidth - 72));
        const boxHeight = Math.round(boxWidth * 0.35);
        const margin = 36;

        let x = pageWidth - boxWidth - margin;
        let y = pageHeight - boxHeight - margin;
        if (options.position === 'bottom-left') {
          x = margin;
          y = pageHeight - boxHeight - margin;
        } else if (options.position === 'bottom-center') {
          x = (pageWidth - boxWidth) / 2;
          y = pageHeight - boxHeight - margin;
        } else if (options.position === 'top-right') {
          x = pageWidth - boxWidth - margin;
          y = margin;
        } else if (options.position === 'top-left') {
          x = margin;
          y = margin;
        } else if (options.position === 'center') {
          x = (pageWidth - boxWidth) / 2;
          y = (pageHeight - boxHeight) / 2;
        }

        await new Promise<void>((resolve, reject) => {
          const doc = new PDFDocument({
            size: [pageWidth, pageHeight],
            margin: 0,
            autoFirstPage: false,
          });
          const out = createWriteStream(overlayPath);
          doc.pipe(out);
          out.on('finish', resolve);
          out.on('error', reject);
          doc.on('error', reject);

          for (let i = 1; i <= pageCount; i++) {
            doc.addPage({ size: [pageWidth, pageHeight], margin: 0 });
            if (!targetPages.has(i)) continue;

            if (sigBuffer) {
              doc.image(sigBuffer, x, y, {
                fit: [boxWidth, boxHeight],
                align: 'center',
                valign: 'center',
              });
            } else {
              doc.save();
              doc.font('Times-Italic');
              doc.fillColor('#111827');
              doc.fontSize(Math.max(16, Math.round(boxHeight * 0.48)));
              doc.text(options.text, x, y + boxHeight * 0.2, {
                width: boxWidth,
                align: 'center',
                lineBreak: false,
              });
              doc
                .moveTo(x + 8, y + boxHeight - 6)
                .lineTo(x + boxWidth - 8, y + boxHeight - 6)
                .strokeColor('#111827')
                .lineWidth(0.75)
                .stroke();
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

export function createCropPdfEngine(): PdfCropEngine {
  return {
    async crop({
      inputPath,
      outputPath,
      options,
      signal,
    }: {
      inputPath: string;
      outputPath: string;
      options: CropPdfOptions;
      signal: AbortSignal;
    }): Promise<void> {
      const info = await runBinary('pdfinfo', [inputPath], { signal });
      const meta = parsePdfInfoOutput(info.stdout);
      const [width, height] = parsePageSizePts(meta['page size']);

      const x0 = Math.max(0, Math.min(options.left, width / 2 - 18));
      const y0 = Math.max(0, Math.min(options.bottom, height / 2 - 18));
      const x1 = Math.max(x0 + 36, width - Math.max(0, Math.min(options.right, width / 2 - 18)));
      const y1 = Math.max(y0 + 36, height - Math.max(0, Math.min(options.top, height / 2 - 18)));

      const pdfmarkPath = join(dirname(outputPath), 'crop.pdfmark');
      await writeFile(
        pdfmarkPath,
        `[ /CropBox [${x0.toFixed(2)} ${y0.toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)}] /PAGES pdfmark\n`,
        'utf8',
      );

      try {
        await runBinary(
          'gs',
          [
            '-sDEVICE=pdfwrite',
            '-dCompatibilityLevel=1.4',
            '-dNOPAUSE',
            '-dQUIET',
            '-dBATCH',
            '-dSAFER',
            `-sOutputFile=${outputPath}`,
            inputPath,
            pdfmarkPath,
          ],
          { signal },
        );
      } finally {
        await rm(pdfmarkPath, { force: true });
      }
    },
  };
}

export function createNupPdfEngine(): PdfNupEngine {
  return {
    async createNup({
      inputPath,
      outputPath,
      tempDir,
      options,
      signal,
    }: {
      inputPath: string;
      outputPath: string;
      tempDir: string;
      options: NupPdfOptions;
      signal: AbortSignal;
    }): Promise<void> {
      const pageFiles = await renderPdfPagesToPng(inputPath, tempDir, options.dpi, signal);
      const isLandscape = options.orientation === 'landscape';
      const sheetWidth = isLandscape ? 841.89 : 595.28;
      const sheetHeight = isLandscape ? 595.28 : 841.89;

      const cols = 2;
      const rows = options.pagesPerSheet === 4 ? 2 : 1;
      const perSheet = cols * rows;
      const margin = options.margin;
      const gap = 12;

      const cellWidth = (sheetWidth - margin * 2 - gap * (cols - 1)) / cols;
      const cellHeight = (sheetHeight - margin * 2 - gap * (rows - 1)) / rows;

      await new Promise<void>((resolve, reject) => {
        const doc = new PDFDocument({
          size: [sheetWidth, sheetHeight],
          margin: 0,
          autoFirstPage: false,
        });
        const out = createWriteStream(outputPath);
        doc.pipe(out);
        out.on('finish', resolve);
        out.on('error', reject);
        doc.on('error', reject);

        for (let i = 0; i < pageFiles.length; i += perSheet) {
          doc.addPage({ size: [sheetWidth, sheetHeight], margin: 0 });
          for (let slot = 0; slot < perSheet; slot++) {
            const pageFile = pageFiles[i + slot];
            if (!pageFile) break;
            const col = slot % cols;
            const row = Math.floor(slot / cols);
            const x = margin + col * (cellWidth + gap);
            const y = margin + row * (cellHeight + gap);

            doc.image(pageFile, x, y, {
              fit: [cellWidth, cellHeight],
              align: 'center',
              valign: 'center',
            });
            doc.rect(x, y, cellWidth, cellHeight).strokeColor('#e4e4e7').lineWidth(0.5).stroke();
          }
        }

        doc.end();
      });
    },
  };
}

export function createResizePdfEngine(): PdfResizeEngine {
  return {
    async resize({
      inputPath,
      outputPath,
      options,
      signal,
    }: {
      inputPath: string;
      outputPath: string;
      options: ResizePdfOptions;
      signal: AbortSignal;
    }): Promise<void> {
      let widthPt: number;
      let heightPt: number;

      if (options.pageSize === 'custom') {
        widthPt = options.customWidthPt ?? 595.28;
        heightPt = options.customHeightPt ?? 841.89;
      } else {
        const [baseW, baseH] = PAGE_SIZES_PT[options.pageSize];
        widthPt = baseW;
        heightPt = baseH;
      }

      if (options.orientation === 'landscape' && widthPt < heightPt) {
        [widthPt, heightPt] = [heightPt, widthPt];
      } else if (options.orientation === 'portrait' && widthPt > heightPt) {
        [widthPt, heightPt] = [heightPt, widthPt];
      }

      await runBinary(
        'gs',
        [
          '-sDEVICE=pdfwrite',
          '-dCompatibilityLevel=1.4',
          '-dNOPAUSE',
          '-dQUIET',
          '-dBATCH',
          '-dSAFER',
          '-dFIXEDMEDIA',
          '-dPDFFitPage',
          `-dDEVICEWIDTHPOINTS=${Math.round(widthPt)}`,
          `-dDEVICEHEIGHTPOINTS=${Math.round(heightPt)}`,
          `-sOutputFile=${outputPath}`,
          inputPath,
        ],
        { signal },
      );
    },
  };
}

export function createFlattenPdfEngine(): PdfFlattenEngine {
  return {
    async flatten({
      inputPath,
      outputPath,
      signal,
    }: {
      inputPath: string;
      outputPath: string;
      signal: AbortSignal;
    }): Promise<void> {
      await runBinary(
        'gs',
        [
          '-sDEVICE=pdfwrite',
          '-dCompatibilityLevel=1.4',
          '-dNOPAUSE',
          '-dQUIET',
          '-dBATCH',
          '-dSAFER',
          '-dPreserveAnnots=false',
          `-sOutputFile=${outputPath}`,
          inputPath,
        ],
        { signal },
      );
    },
  };
}

export function createPdfMetadataInspectEngine(): PdfMetadataInspectEngine {
  return {
    async inspect({
      inputPath,
      signal,
    }: {
      inputPath: string;
      signal: AbortSignal;
    }): Promise<PdfInspectionResult> {
      const [info, fontsRes, fileStat] = await Promise.all([
        runBinary('pdfinfo', [inputPath], { signal }),
        runBinary('pdffonts', [inputPath], { signal }).catch(() => ({
          stdout: '',
          stderr: '',
          exitCode: 0,
        })),
        stat(inputPath),
      ]);

      const meta = parsePdfInfoOutput(info.stdout);
      const fonts: string[] = [];
      const fontLines = fontsRes.stdout.split(/\r?\n/).slice(2);
      for (const line of fontLines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        const name = trimmed.split(/\s+/)[0];
        if (name && !fonts.includes(name)) {
          fonts.push(name);
        }
      }

      const pageCount = Number.parseInt(meta['pages'] ?? '1', 10);

      return {
        pageCount: Number.isFinite(pageCount) && pageCount > 0 ? pageCount : 1,
        pdfVersion: meta['pdf version'] ?? 'Unknown',
        fileSizeBytes: fileStat.size,
        pageSize: meta['page size'] ?? 'Unknown',
        encrypted: (meta['encrypted'] ?? 'no').toLowerCase().startsWith('yes'),
        linearized: (meta['optimized'] ?? 'no').toLowerCase() === 'yes',
        title: meta['title'] ?? '',
        author: meta['author'] ?? '',
        subject: meta['subject'] ?? '',
        keywords: meta['keywords'] ?? '',
        creator: meta['creator'] ?? '',
        producer: meta['producer'] ?? '',
        creationDate: meta['creationdate'] ?? '',
        modDate: meta['moddate'] ?? '',
        fonts,
      };
    },
  };
}

export function createEditMetadataEngine(): PdfEditMetadataEngine {
  return {
    async editMetadata({
      inputPath,
      outputPath,
      options,
      signal,
    }: {
      inputPath: string;
      outputPath: string;
      options: EditMetadataOptions;
      signal: AbortSignal;
    }): Promise<void> {
      const pdfmarkPath = join(dirname(outputPath), 'docinfo.pdfmark');
      const content = `[ /Title (${escapePdfMarkString(options.title)})
  /Author (${escapePdfMarkString(options.author)})
  /Subject (${escapePdfMarkString(options.subject)})
  /Keywords (${escapePdfMarkString(options.keywords)})
  /DOCINFO pdfmark
`;
      await writeFile(pdfmarkPath, content, 'utf8');

      try {
        await runBinary(
          'gs',
          [
            '-sDEVICE=pdfwrite',
            '-dCompatibilityLevel=1.4',
            '-dNOPAUSE',
            '-dQUIET',
            '-dBATCH',
            '-dSAFER',
            `-sOutputFile=${outputPath}`,
            inputPath,
            pdfmarkPath,
          ],
          { signal },
        );
      } finally {
        await rm(pdfmarkPath, { force: true });
      }
    },
  };
}

export function createPdfPagePreviewEngine(): PdfPagePreviewEngine {
  return {
    async renderPage({
      inputPath,
      outputPath,
      page,
      dpi,
      signal,
    }: {
      inputPath: string;
      outputPath: string;
      page: number;
      dpi: 72 | 96 | 120;
      signal: AbortSignal;
    }): Promise<void> {
      const prefix = outputPath.endsWith('.png') ? outputPath.slice(0, -4) : outputPath;
      await runBinary(
        'pdftoppm',
        [
          '-png',
          '-r',
          String(dpi),
          '-f',
          String(page),
          '-l',
          String(page),
          '-singlefile',
          inputPath,
          prefix,
        ],
        { signal },
      );
    },
  };
}

export function createRedactPdfEngine(): PdfRedactEngine {
  return {
    async redact({
      inputPath,
      outputPath,
      tempDir,
      options,
      signal,
    }: {
      inputPath: string;
      outputPath: string;
      tempDir: string;
      options: RedactPdfOptions;
      signal: AbortSignal;
    }): Promise<void> {
      const pageFiles = await renderPdfPagesToPng(inputPath, tempDir, options.dpi, signal);
      const renderedBuffers: { buffer: Buffer; width: number; height: number }[] = [];

      for (let idx = 0; idx < pageFiles.length; idx++) {
        const pageNum = idx + 1;
        const pagePath = pageFiles[idx];
        if (!pagePath) continue;
        const boxes = options.boxes.filter((box) => box.page === pageNum);
        const image = sharp(pagePath);
        const meta = await image.metadata();
        const width = meta.width ?? 1000;
        const height = meta.height ?? 1400;

        if (boxes.length === 0) {
          renderedBuffers.push({ buffer: await image.png().toBuffer(), width, height });
          continue;
        }

        const rects = boxes
          .map((box) => {
            const rx = Math.max(0, Math.round(box.x * width));
            const ry = Math.max(0, Math.round(box.y * height));
            const rw = Math.max(1, Math.min(width - rx, Math.round(box.width * width)));
            const rh = Math.max(1, Math.min(height - ry, Math.round(box.height * height)));
            return `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#000000" />`;
          })
          .join('');

        const svgOverlay = Buffer.from(
          `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`,
        );
        const redacted = await image
          .composite([{ input: svgOverlay, left: 0, top: 0 }])
          .png()
          .toBuffer();
        renderedBuffers.push({ buffer: redacted, width, height });
      }

      await new Promise<void>((resolve, reject) => {
        const doc = new PDFDocument({ margin: 0, autoFirstPage: false });
        const out = createWriteStream(outputPath);
        doc.pipe(out);
        out.on('finish', resolve);
        out.on('error', reject);
        doc.on('error', reject);

        const pxToPt = 72 / options.dpi;
        for (const page of renderedBuffers) {
          const wPt = page.width * pxToPt;
          const hPt = page.height * pxToPt;
          doc.addPage({ size: [wPt, hPt], margin: 0 });
          doc.image(page.buffer, 0, 0, { width: wPt, height: hPt });
        }

        doc.end();
      });
    },
  };
}

export function createComparePdfEngine(): PdfCompareEngine {
  return {
    async compare({
      firstPath,
      secondPath,
      outputPath,
      tempDir,
      options,
      signal,
    }: {
      firstPath: string;
      secondPath: string;
      outputPath: string;
      tempDir: string;
      options: ComparePdfOptions;
      signal: AbortSignal;
    }): Promise<void> {
      const dirA = join(tempDir, 'a');
      const dirB = join(tempDir, 'b');
      const [pagesA, pagesB] = await Promise.all([
        renderPdfPagesToPng(firstPath, dirA, options.dpi, signal),
        renderPdfPagesToPng(secondPath, dirB, options.dpi, signal),
      ]);

      const totalPages = Math.max(pagesA.length, pagesB.length);
      const sheetW = 841.89;
      const sheetH = 595.28;
      const margin = 20;
      const gap = 12;
      const colW = (sheetW - margin * 2 - gap * 2) / 3;
      const colH = sheetH - margin * 2 - 28;

      await new Promise<void>((resolve, reject) => {
        const doc = new PDFDocument({ size: [sheetW, sheetH], margin: 0, autoFirstPage: false });
        const out = createWriteStream(outputPath);
        doc.pipe(out);
        out.on('finish', resolve);
        out.on('error', reject);
        doc.on('error', reject);

        void (async () => {
          try {
            for (let i = 0; i < totalPages; i++) {
              const pathA = pagesA[i];
              const pathB = pagesB[i];
              doc.addPage({ size: [sheetW, sheetH], margin: 0 });

              doc.fillColor('#18181b').fontSize(10);
              doc.text(`Page ${i + 1} of ${totalPages}`, margin, margin - 6, { width: 200 });
              doc.text('Document A', margin, margin + 8, { width: colW, align: 'center' });
              doc.text('Visual Diff', margin + colW + gap, margin + 8, {
                width: colW,
                align: 'center',
              });
              doc.text('Document B', margin + (colW + gap) * 2, margin + 8, {
                width: colW,
                align: 'center',
              });

              const yTop = margin + 26;

              if (pathA) {
                doc.image(pathA, margin, yTop, {
                  fit: [colW, colH],
                  align: 'center',
                  valign: 'center',
                });
              }
              if (pathB) {
                doc.image(pathB, margin + (colW + gap) * 2, yTop, {
                  fit: [colW, colH],
                  align: 'center',
                  valign: 'center',
                });
              }

              let diffBuf: Buffer;
              let diffPct = 0;
              if (pathA && pathB) {
                const metaA = await sharp(pathA).metadata();
                const metaB = await sharp(pathB).metadata();
                const w = Math.max(metaA.width ?? 1, metaB.width ?? 1);
                const h = Math.max(metaA.height ?? 1, metaB.height ?? 1);

                const [rawA, rawB] = await Promise.all([
                  sharp(pathA)
                    .resize(w, h, {
                      fit: 'contain',
                      background: { r: 255, g: 255, b: 255, alpha: 1 },
                    })
                    .ensureAlpha()
                    .raw()
                    .toBuffer(),
                  sharp(pathB)
                    .resize(w, h, {
                      fit: 'contain',
                      background: { r: 255, g: 255, b: 255, alpha: 1 },
                    })
                    .ensureAlpha()
                    .raw()
                    .toBuffer(),
                ]);

                const outRaw = Buffer.alloc(w * h * 4);
                let changed = 0;
                const pixelCount = w * h;
                for (let p = 0; p < pixelCount; p++) {
                  const idx = p * 4;
                  const rA = rawA[idx] ?? 255;
                  const gA = rawA[idx + 1] ?? 255;
                  const bA = rawA[idx + 2] ?? 255;
                  const rB = rawB[idx] ?? 255;
                  const gB = rawB[idx + 1] ?? 255;
                  const bB = rawB[idx + 2] ?? 255;
                  const delta = Math.max(Math.abs(rA - rB), Math.abs(gA - gB), Math.abs(bA - bB));
                  if (delta > options.threshold) {
                    changed++;
                    outRaw[idx] = 220;
                    outRaw[idx + 1] = 38;
                    outRaw[idx + 2] = 38;
                    outRaw[idx + 3] = 255;
                  } else {
                    const lum = Math.round(rB * 0.3 + gB * 0.59 + bB * 0.11);
                    const faded = Math.min(255, Math.round(lum * 0.35 + 255 * 0.65));
                    outRaw[idx] = faded;
                    outRaw[idx + 1] = faded;
                    outRaw[idx + 2] = faded;
                    outRaw[idx + 3] = 255;
                  }
                }
                diffPct = (changed / pixelCount) * 100;
                diffBuf = await sharp(outRaw, { raw: { width: w, height: h, channels: 4 } })
                  .png()
                  .toBuffer();
              } else {
                diffPct = 100;
                const existing = pathA ?? pathB;
                diffBuf = existing
                  ? await sharp(existing).tint({ r: 220, g: 38, b: 38 }).png().toBuffer()
                  : Buffer.alloc(0);
              }

              if (diffBuf.length > 0) {
                doc.image(diffBuf, margin + colW + gap, yTop, {
                  fit: [colW, colH],
                  align: 'center',
                  valign: 'center',
                });
              }
              doc.fillColor(diffPct > 0 ? '#dc2626' : '#16a34a').fontSize(8);
              doc.text(
                diffPct > 0 ? `${diffPct.toFixed(2)}% pixels changed` : 'Identical',
                margin + colW + gap,
                sheetH - margin - 4,
                { width: colW, align: 'center' },
              );
            }
            doc.end();
          } catch (error) {
            doc.destroy();
            reject(error);
          }
        })();
      });
    },
  };
}
