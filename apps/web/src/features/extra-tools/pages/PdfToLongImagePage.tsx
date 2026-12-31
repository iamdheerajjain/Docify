import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ExtraToolView } from '../components/ExtraToolView';

export default function PdfToLongImagePage() {
  const [format, setFormat] = useState<'png' | 'jpg' | 'webp'>('png');
  const [dpi, setDpi] = useState<96 | 150>(96);

  return (
    <ExtraToolView
      slug="pdf-to-long-image"
      fallbackFileName={`long.${format}`}
      options={{ format, dpi }}
    >
      <div className="space-y-4">
        <Field>
          <FieldLabel>Output format</FieldLabel>
          <ToggleGroup
            value={[format]}
            onValueChange={(values) => {
              const next = values[0];
              if (next === 'png' || next === 'jpg' || next === 'webp') {
                setFormat(next);
              }
            }}
            variant="outline"
            spacing={1}
            className="w-full"
            aria-label="Output format"
          >
            <ToggleGroupItem value="png" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
              PNG
            </ToggleGroupItem>
            <ToggleGroupItem value="jpg" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
              JPG
            </ToggleGroupItem>
            <ToggleGroupItem value="webp" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
              WebP
            </ToggleGroupItem>
          </ToggleGroup>
        </Field>

        <Field>
          <FieldLabel>Resolution</FieldLabel>
          <ToggleGroup
            value={[String(dpi)]}
            onValueChange={(values) => {
              if (values[0] === '96') setDpi(96);
              if (values[0] === '150') setDpi(150);
            }}
            variant="outline"
            spacing={1}
            className="w-full"
            aria-label="Resolution"
          >
            <ToggleGroupItem value="96" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
              96 DPI (smaller)
            </ToggleGroupItem>
            <ToggleGroupItem value="150" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
              150 DPI (sharper)
            </ToggleGroupItem>
          </ToggleGroup>
          <FieldDescription>
            Stitches all PDF pages vertically into a single continuous image.
          </FieldDescription>
        </Field>
      </div>
    </ExtraToolView>
  );
}
