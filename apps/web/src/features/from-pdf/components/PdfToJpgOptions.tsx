import { PDF_TO_JPG_DPI_OPTIONS, type PdfToJpgOptions } from '@repo/shared';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export interface PdfToJpgOptionsProps {
  readonly dpi: PdfToJpgOptions['dpi'];
  readonly onDpiChange: (dpi: PdfToJpgOptions['dpi']) => void;
}

const DPI_LABELS: Readonly<Record<PdfToJpgOptions['dpi'], string>> = {
  96: '96 DPI (small)',
  150: '150 DPI (standard)',
  200: '200 DPI (high)',
};

function parseDpiValue(value: string | undefined): PdfToJpgOptions['dpi'] | null {
  if (value === '96') return 96;
  if (value === '150') return 150;
  if (value === '200') return 200;
  return null;
}

export function PdfToJpgOptionsForm({ dpi, onDpiChange }: PdfToJpgOptionsProps) {
  return (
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
  );
}
