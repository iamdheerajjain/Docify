import { rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { CompressPdfOptions } from '@repo/shared';

import { AppError } from '@/shared/errors/AppError';
import { runBinary } from '@/shared/utils/runBinary';
import type { PdfGrayscaleEngine, PdfLocalCompressEngine, PdfToPdfaEngine } from '../engine.types';

async function assertNonEmptyOutput(outputPath: string): Promise<void> {
  const info = await stat(outputPath);
  if (info.size === 0) {
    throw new AppError('CONVERSION_FAILED');
  }
}

const DEFAULT_SRGB_ICC_PATH = '/usr/share/color/icc/ghostscript/srgb.icc';

function buildPdfaDefPostScript(iccProfilePath: string): string {
  const escapedPath = iccProfilePath
    .replaceAll('\\', '/')
    .replaceAll('(', '\\(')
    .replaceAll(')', '\\)');

  return [
    '%!',
    `/ICCProfile (${escapedPath}) def`,
    '[/_objdef {icc_PDFA} /type /stream /OBJ pdfmark',
    '[{icc_PDFA} << /N 3 >> /PUT pdfmark',
    '[{icc_PDFA} ICCProfile (r) file /PUT pdfmark',
    '[/_objdef {OutputIntent_PDFA} /type /dict /OBJ pdfmark',
    '[{OutputIntent_PDFA} <<',
    '  /Type /OutputIntent',
    '  /S /GTS_PDFA1',
    '  /DestOutputProfile {icc_PDFA}',
    '  /OutputConditionIdentifier (sRGB)',
    '>> /PUT pdfmark',
    '[{Catalog} <</OutputIntents [ {OutputIntent_PDFA} ]>> /PUT pdfmark',
    '',
  ].join('\n');
}

export interface GhostscriptEngineOptions {
  readonly iccProfilePath?: string;
}

export function createGhostscriptPdfaEngine(
  options: GhostscriptEngineOptions = {},
): PdfToPdfaEngine {
  const iccProfilePath = options.iccProfilePath ?? DEFAULT_SRGB_ICC_PATH;

  return {
    async convert({ inputPath, outputPath, signal }): Promise<void> {
      const pdfaDefPath = join(dirname(outputPath), 'PDFA_def.ps');
      await writeFile(pdfaDefPath, buildPdfaDefPostScript(iccProfilePath), 'utf8');

      try {
        await runBinary(
          'gs',
          [
            '-dSAFER',
            '-dBATCH',
            '-dNOPAUSE',
            '-dNOOUTERSAVE',
            '-dPDFA=2',
            '-dPDFACompatibilityPolicy=1',
            '-sDEVICE=pdfwrite',
            '-sColorConversionStrategy=RGB',
            '-sProcessColorModel=DeviceRGB',
            `--permit-file-read=${iccProfilePath}`,
            `-sOutputFile=${outputPath}`,
            pdfaDefPath,
            inputPath,
          ],
          { signal },
        );
        await assertNonEmptyOutput(outputPath);
      } finally {
        await rm(pdfaDefPath, { force: true });
      }
    },
  };
}

export function createGhostscriptGrayscaleEngine(): PdfGrayscaleEngine {
  return {
    async convert({ inputPath, outputPath, signal }): Promise<void> {
      await runBinary(
        'gs',
        [
          '-dSAFER',
          '-dBATCH',
          '-dNOPAUSE',
          '-sDEVICE=pdfwrite',
          '-sColorConversionStrategy=Gray',
          '-dProcessColorModel=/DeviceGray',
          '-dCompatibilityLevel=1.4',
          `-sOutputFile=${outputPath}`,
          inputPath,
        ],
        { signal },
      );
      await assertNonEmptyOutput(outputPath);
    },
  };
}

function mapCompressLevelToGsPreset(level: CompressPdfOptions['level']): string {
  switch (level) {
    case 'high':
      return '/screen';
    case 'low':
      return '/printer';
    case 'medium':
    default:
      return '/ebook';
  }
}

export function createGhostscriptLocalCompressEngine(): PdfLocalCompressEngine {
  return {
    async compress({ inputPath, outputPath, level, signal }): Promise<void> {
      const preset = mapCompressLevelToGsPreset(level);
      await runBinary(
        'gs',
        [
          '-dSAFER',
          '-dBATCH',
          '-dNOPAUSE',
          '-dQUIET',
          '-sDEVICE=pdfwrite',
          '-dCompatibilityLevel=1.4',
          `-dPDFSETTINGS=${preset}`,
          `-sOutputFile=${outputPath}`,
          inputPath,
        ],
        { signal },
      );
      await assertNonEmptyOutput(outputPath);
    },
  };
}
