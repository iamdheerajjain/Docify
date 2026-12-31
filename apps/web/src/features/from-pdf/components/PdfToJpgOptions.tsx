import {
  PDF_IMAGE_FORMATS,
  PDF_TO_JPG_DPI_OPTIONS,
  type PdfImageFormat,
  type PdfToJpgOptions,
} from '@repo/shared';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export interface PdfToJpgOptionsProps {
  readonly dpi: PdfToJpgOptions['dpi'];
  readonly onDpiChange: (dpi: PdfToJpgOptions['dpi']) => void;
  readonly format: PdfImageFormat;
  readonly onFormatChange: (format: PdfImageFormat) => void;
}

const DPI_LABELS: Readonly<Record<PdfToJpgOptions['dpi'], string>> = {
  96: '96 DPI (small)',
  150: '150 DPI (standard)',
  200: '200 DPI (high)',
};

const FORMAT_LABELS: Readonly<Record<PdfImageFormat, string>> = {
  jpg: 'JPG',
  png: 'PNG',
  tiff: 'TIFF',
  webp: 'WebP',
};

function parseDpiValue(value: string | undefined): PdfToJpgOptions['dpi'] | null {
  if (value === '96') return 96;
  if (value === '150') return 150;
  if (value === '200') return 200;
  return null;
}

function isPdfImageFormat(value: string | undefined): value is PdfImageFormat {
  return value === 'jpg' || value === 'png' || value === 'tiff' || value === 'webp';
}

export function PdfToJpgOptionsForm({
  dpi,
  onDpiChange,
  format,
  onFormatChange,
}: PdfToJpgOptionsProps) {
  return (
    <div className="space-y-4">
      <Field>
        <FieldLabel>Output format</FieldLabel>
        <ToggleGroup
          value={[format]}
          onValueChange={(values) => {
            const next = values[0];
            if (isPdfImageFormat(next)) {
              onFormatChange(next);
            }
          }}
          variant="outline"
          spacing={1}
          className="w-full"
          aria-label="Output format"
        >
          {PDF_IMAGE_FORMATS.map((option) => (
            <ToggleGroupItem
              key={option}
              value={option}
              className="w-full min-w-0 flex-1 pointer-coarse:min-h-11"
            >
              {FORMAT_LABELS[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>

      <Field>
        <FieldLabel>Resolution</FieldLabel>
        <ToggleGroup
          value={[String(dpi)]}
          onValueChange={(values) => {
            const parsed = parseDpiValue(values[0]);
            if (parsed !== null) {
              onDpiChange(parsed);
            }
          }}
          variant="outline"
          spacing={1}
          className="w-full flex-col sm:flex-row"
          aria-label="Resolution"
        >
          {PDF_TO_JPG_DPI_OPTIONS.map((option) => (
            <ToggleGroupItem
              key={option}
              value={String(option)}
              className="w-full min-w-0 flex-1 pointer-coarse:min-h-11"
            >
              {DPI_LABELS[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <FieldDescription>
          Higher resolution produces sharper images with larger file sizes.
        </FieldDescription>
      </Field>
    </div>
  );
}
