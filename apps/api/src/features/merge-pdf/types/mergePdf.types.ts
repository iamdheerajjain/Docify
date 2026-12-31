export interface OutputPathProvider {
  createFilePath(extension?: string): string;
}

export interface MergePdfInput {
  readonly inputPaths: readonly string[];
  readonly outputPaths: OutputPathProvider;
  readonly signal: AbortSignal;
}

export interface MergePdfOutput {
  readonly filePath: string;
  readonly fileName: string;
  readonly contentType: 'application/pdf';
}

export interface MergePdfRepository {
  isEncrypted(inputPath: string, signal: AbortSignal): Promise<boolean>;
  getPageCount(inputPath: string, signal: AbortSignal): Promise<number>;
  merge(
    inputPaths: readonly string[],
    outputPaths: OutputPathProvider,
    signal: AbortSignal,
  ): Promise<string>;
}
