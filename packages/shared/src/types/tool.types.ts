export type ToolGroup = 'to-pdf' | 'from-pdf' | 'organize';

export type ToolSlug =
  | 'jpg-to-pdf'
  | 'word-to-pdf'
  | 'powerpoint-to-pdf'
  | 'excel-to-pdf'
  | 'html-to-pdf'
  | 'pdf-to-jpg'
  | 'pdf-to-word'
  | 'pdf-to-powerpoint'
  | 'pdf-to-excel'
  | 'pdf-to-pdfa'
  | 'merge-pdf'
  | 'split-pdf'
  | 'compress-pdf';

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
  readonly processedBy: 'server' | 'adobe';
}
