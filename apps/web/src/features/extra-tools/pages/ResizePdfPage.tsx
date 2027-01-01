import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ExtraToolView } from '../components/ExtraToolView';

type TargetPageSize = 'a4' | 'letter' | 'legal' | 'a3' | 'a5' | 'custom';

export default function ResizePdfPage() {
  const [pageSize, setPageSize] = useState<TargetPageSize>('a4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [customWidthPt, setCustomWidthPt] = useState(595);
  const [customHeightPt, setCustomHeightPt] = useState(842);

  return (
    <ExtraToolView
      slug="resize-pdf"
      fallbackFileName="resized.pdf"
      options={{
        pageSize,
        orientation,
        ...(pageSize === 'custom'
          ? {
              customWidthPt: Math.min(2880, Math.max(72, customWidthPt || 595)),
              customHeightPt: Math.min(2880, Math.max(72, customHeightPt || 842)),
            }
          : {}),
      }}
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="resize-size">Target page size</FieldLabel>
            <select
              id="resize-size"
              value={pageSize}
              onChange={(event) => setPageSize(event.target.value as TargetPageSize)}
              className="border-input bg-background flex h-9 w-full rounded-full border px-4 text-sm"
            >
              <option value="a4">A4 (210 × 297 mm)</option>
              <option value="letter">Letter (8.5 × 11 in)</option>
              <option value="legal">Legal (8.5 × 14 in)</option>
              <option value="a3">A3 (297 × 420 mm)</option>
              <option value="a5">A5 (148 × 210 mm)</option>
              <option value="custom">Custom (pt)</option>
            </select>
          </Field>
          <Field>
            <FieldLabel>Orientation</FieldLabel>
            <div className="flex gap-2">
              {(['portrait', 'landscape'] as const).map((item) => (
                <Button
                  key={item}
                  type="button"
                  size="sm"
                  variant={orientation === item ? 'default' : 'outline'}
                  onClick={() => setOrientation(item)}
                >
                  {item === 'portrait' ? 'Portrait' : 'Landscape'}
                </Button>
              ))}
            </div>
          </Field>
        </div>

        {pageSize === 'custom' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="resize-w">Width (pt)</FieldLabel>
              <Input
                id="resize-w"
                type="number"
                min={72}
                max={2880}
                value={customWidthPt}
                onChange={(event) => setCustomWidthPt(Number(event.target.value))}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="resize-h">Height (pt)</FieldLabel>
              <Input
                id="resize-h"
                type="number"
                min={72}
                max={2880}
                value={customHeightPt}
                onChange={(event) => setCustomHeightPt(Number(event.target.value))}
              />
            </Field>
          </div>
        ) : null}

        <FieldDescription>
          Rescales every page uniformly to fit the target dimensions via Ghostscript (-dPDFFitPage).
        </FieldDescription>
      </div>
    </ExtraToolView>
  );
}
