import type { SplitPdfOptions } from '@repo/shared';

export interface SplitOutputProvider {
  readonly dir: string;
  createFilePath(extension?: string): string;
}

export interface SplitPdfInput {
  readonly inputPath: string;
  readonly options: SplitPdfOptions;
  readonly outputPaths: SplitOutputProvider;
  readonly signal: AbortSignal;
}

export interface SplitPdfOutput {
  readonly filePath: string;
  readonly fileName: string;
  readonly contentType: string;
}

export interface SplitPdfRepository {
  isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean>;
  getPageCount(inputPath: string, signal: AbortSignal): Promise<number>;
  extractRanges(
    inputPath: string,
    ranges: string,
    outputPaths: SplitOutputProvider,
    signal: AbortSignal,
  ): Promise<string>;
  splitAll(
    inputPath: string,
    outputPaths: SplitOutputProvider,
    signal: AbortSignal,
  ): Promise<{ readonly filePath: string; readonly count: number }>;
}
