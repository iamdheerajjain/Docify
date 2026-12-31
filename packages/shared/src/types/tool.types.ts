export type ToolGroup = 'to-pdf' | 'from-pdf' | 'organize' | 'edit' | 'security' | 'images';

export type ToolSlug =
  | 'jpg-to-pdf'
  | 'word-to-pdf'
  | 'powerpoint-to-pdf'
  | 'excel-to-pdf'
  | 'html-to-pdf'
  | 'markdown-to-pdf'
  | 'pdf-to-jpg'
  | 'pdf-to-long-image'
  | 'pdf-to-word'
  | 'pdf-to-powerpoint'
  | 'pdf-to-excel'
  | 'pdf-to-pdfa'
  | 'pdf-to-text'
  | 'pdf-to-rtf'
  | 'extract-images'
  | 'more-to-pdf'
  | 'merge-pdf'
  | 'split-pdf'
  | 'compress-pdf'
  | 'image-converter'
  | 'grayscale-pdf'
  | 'repair-pdf'
  | 'linearize-pdf'
  | 'protect-pdf'
  | 'unlock-pdf'
  | 'rotate-pdf'
  | 'organize-pages'
  | 'ocr-pdf'
  | 'autotag-pdf'
  | 'watermark-pdf'
  | 'strip-metadata'
  | 'svg-to-image'
  | 'sign-pdf'
  | 'crop-pdf'
  | 'nup-pdf'
  | 'resize-pdf'
  | 'flatten-pdf'
  | 'inspect-pdf'
  | 'redact-pdf'
  | 'compare-pdf'
  | 'image-editor'
  | 'qr-generator'
  | 'heic-to-image';

export interface ToolDefinition {
  readonly slug: ToolSlug;
  readonly group: ToolGroup;
  readonly title: string;
  readonly description: string;
  readonly actionLabel: string;
  readonly acceptedExtensions: readonly string[];
  readonly acceptedMimeTypes: readonly string[];
  readonly minFiles: number;
  readonly maxFiles: number;
  readonly processedBy: 'server' | 'adobe' | 'browser';
}
