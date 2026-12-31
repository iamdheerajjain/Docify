import type { CompressPdfOptions } from '@repo/shared';

export interface CompressOutputProvider {
  createFilePath(extension?: string): string;
}

export interface CompressPdfInput {
  readonly inputPath: string;
  readonly originalFileName: string;
  readonly options: CompressPdfOptions;
  readonly outputPaths: CompressOutputProvider;
  readonly signal: AbortSignal;
}

export interface CompressPdfOutput {
  readonly filePath: string;
  readonly fileName: string;
  readonly contentType: string;
}

export interface CompressPdfRepository {
  isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean>;
  getPageCount(inputPath: string, signal: AbortSignal): Promise<number>;
  compress(
    inputPath: string,
    level: CompressPdfOptions['level'],
    engine: CompressPdfOptions['engine'],
    outputPaths: CompressOutputProvider,
    signal: AbortSignal,
  ): Promise<string>;
}
