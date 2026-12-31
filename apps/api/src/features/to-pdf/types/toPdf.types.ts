import type { HtmlToPdfOptions, ImageToPdfOptions } from '@repo/shared';

export type OfficeExtension = 'doc' | 'docx' | 'ppt' | 'pptx' | 'xls' | 'xlsx';
export type HtmlExtension = 'html' | 'zip';

export interface ToPdfOutputProvider {
  createFilePath(extension?: string): string;
}

export interface ImageToPdfInput {
  readonly inputPaths: readonly string[];
  readonly options: ImageToPdfOptions;
  readonly outputPaths: ToPdfOutputProvider;
  readonly signal: AbortSignal;
}

export interface OfficeToPdfInput {
  readonly inputPath: string;
  readonly originalFileName: string;
  readonly outputPaths: ToPdfOutputProvider;
  readonly signal: AbortSignal;
}

export interface HtmlToPdfInput {
  readonly inputPath: string;
  readonly originalFileName: string;
  readonly options: HtmlToPdfOptions;
  readonly outputPaths: ToPdfOutputProvider;
  readonly signal: AbortSignal;
}

export interface ToPdfOutput {
  readonly filePath: string;
  readonly fileName: string;
  readonly contentType: string;
}

export interface ImageToPdfRepository {
  convert(
    inputPaths: readonly string[],
    options: ImageToPdfOptions,
    outputPaths: ToPdfOutputProvider,
    signal: AbortSignal,
  ): Promise<string>;
}

export interface OfficeToPdfRepository {
  convert(
    inputPath: string,
    inputExtension: OfficeExtension,
    outputPaths: ToPdfOutputProvider,
    signal: AbortSignal,
  ): Promise<string>;
}

export interface HtmlToPdfRepository {
  convert(
    inputPath: string,
    inputExtension: HtmlExtension,
    options: HtmlToPdfOptions,
    outputPaths: ToPdfOutputProvider,
    signal: AbortSignal,
  ): Promise<string>;
}
