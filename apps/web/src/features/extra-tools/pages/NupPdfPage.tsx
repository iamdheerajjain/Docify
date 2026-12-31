import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ExtraToolView } from '../components/ExtraToolView';

export default function NupPdfPage() {
  const [pagesPerSheet, setPagesPerSheet] = useState<2 | 4>(2);
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [margin, setMargin] = useState(18);
  const [dpi, setDpi] = useState<96 | 150>(150);

  return (
    <ExtraToolView
      slug="nup-pdf"
      fallbackFileName={`nup-${pagesPerSheet}up.pdf`}
      options={{
        pagesPerSheet,
        orientation,
        margin: Math.min(72, Math.max(0, Number.isFinite(margin) ? Math.round(margin) : 18)),
        dpi,
      }}
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel>Pages per sheet</FieldLabel>
            <div className="flex gap-2">
              {([2, 4] as const).map((count) => (
                <Button
                  key={count}
                  type="button"
                  size="sm"
                  variant={pagesPerSheet === count ? 'default' : 'outline'}
                  onClick={() => setPagesPerSheet(count)}
                >
                  {count}-up
                </Button>
              ))}
            </div>
          </Field>
          <Field>
            <FieldLabel>Orientation</FieldLabel>
            <div className="flex gap-2">
              {(['landscape', 'portrait'] as const).map((item) => (
                <Button
                  key={item}
                  type="button"
                  size="sm"
                  variant={orientation === item ? 'default' : 'outline'}
                  onClick={() => setOrientation(item)}
                >
                  {item === 'landscape' ? 'Landscape' : 'Portrait'}
                </Button>
              ))}
            </div>
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="nup-margin">Margin (pt)</FieldLabel>
            <Input
              id="nup-margin"
              type="number"
              min={0}
              max={72}
              value={margin}
              onChange={(event) => setMargin(Number(event.target.value))}
            />
          </Field>
          <Field>
            <FieldLabel>Render quality</FieldLabel>
            <div className="flex gap-2">
              {([96, 150] as const).map((value) => (
                <Button
                  key={value}
                  type="button"
                  size="sm"
                  variant={dpi === value ? 'default' : 'outline'}
                  onClick={() => setDpi(value)}
                >
                  {value} DPI
                </Button>
              ))}
            </div>
          </Field>
        </div>
        <FieldDescription>
          Renders pages with Poppler and lays them out cleanly onto A4 sheets using pdfkit.
        </FieldDescription>
      </div>
    </ExtraToolView>
  );
}
