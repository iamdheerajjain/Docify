import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ExtraToolView } from '../components/ExtraToolView';

export default function CropPdfPage() {
  const [top, setTop] = useState(36);
  const [right, setRight] = useState(36);
  const [bottom, setBottom] = useState(36);
  const [left, setLeft] = useState(36);

  const clamp = (value: number) => Math.min(300, Math.max(0, Number.isFinite(value) ? value : 0));

  return (
    <ExtraToolView
      slug="crop-pdf"
      fallbackFileName="cropped.pdf"
      options={{
        top: clamp(top),
        right: clamp(right),
        bottom: clamp(bottom),
        left: clamp(left),
      }}
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          <Field>
            <FieldLabel htmlFor="crop-top">Top (pt)</FieldLabel>
            <Input
              id="crop-top"
              type="number"
              min={0}
              max={300}
              value={top}
              onChange={(event) => setTop(Number(event.target.value))}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="crop-right">Right (pt)</FieldLabel>
            <Input
              id="crop-right"
              type="number"
              min={0}
              max={300}
              value={right}
              onChange={(event) => setRight(Number(event.target.value))}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="crop-bottom">Bottom (pt)</FieldLabel>
            <Input
              id="crop-bottom"
              type="number"
              min={0}
              max={300}
              value={bottom}
              onChange={(event) => setBottom(Number(event.target.value))}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="crop-left">Left (pt)</FieldLabel>
            <Input
              id="crop-left"
              type="number"
              min={0}
              max={300}
              value={left}
              onChange={(event) => setLeft(Number(event.target.value))}
            />
          </Field>
        </div>
        <FieldDescription>
          72 pt equals 1 inch (36 pt trims a 0.5-inch margin from each side via Ghostscript
          CropBox).
        </FieldDescription>
      </div>
    </ExtraToolView>
  );
}
