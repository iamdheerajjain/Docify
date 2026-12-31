import type { HtmlToPdfOptions } from '@repo/shared';

import type { HtmlToPdfEngine } from '@/shared/engines/engine.types';
import type { HtmlExtension, HtmlToPdfRepository, ToPdfOutputProvider } from '../types/toPdf.types';

export interface HtmlToPdfRepositoryDeps {
  readonly htmlToPdf: HtmlToPdfEngine;
}

export function createHtmlToPdfRepository(deps: HtmlToPdfRepositoryDeps): HtmlToPdfRepository {
  return {
    async convert(
      inputPath: string,
      inputExtension: HtmlExtension,
      options: HtmlToPdfOptions,
      outputPaths: ToPdfOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.htmlToPdf.convert({ inputPath, inputExtension, outputPath, options, signal });
      return outputPath;
    },
  };
}
