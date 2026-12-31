import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ExtraToolView } from '../components/ExtraToolView';

export default function ComparePdfPage() {
  const [dpi, setDpi] = useState<72 | 96 | 120>(96);
  const [threshold, setThreshold] = useState(20);

  return (
    <ExtraToolView
      slug="compare-pdf"
      fallbackFileName="comparison-diff.pdf"
      options={{
        dpi,
        threshold: Math.min(
          80,
          Math.max(5, Number.isFinite(threshold) ? Math.round(threshold) : 20),
        ),
      }}
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel>Comparison DPI</FieldLabel>
            <div className="flex gap-2">
              {([72, 96, 120] as const).map((value) => (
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
          <Field>
            <FieldLabel htmlFor="compare-threshold">Sensitivity threshold (5–80)</FieldLabel>
            <Input
              id="compare-threshold"
              type="number"
              min={5}
              max={80}
              value={threshold}
              onChange={(event) => setThreshold(Number(event.target.value))}
            />
          </Field>
        </div>
        <FieldDescription>
          Upload 2 PDFs. Produces a side-by-side landscape PDF showing Document A, highlighted red
          pixel differences, and Document B.
        </FieldDescription>
      </div>
    </ExtraToolView>
  );
}
