import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { PdfThumbnailGrid } from '@/features/conversion';
import { ExtraToolView } from '../components/ExtraToolView';

export default function RotatePdfPage() {
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [ranges, setRanges] = useState('');

  return (
    <ExtraToolView
      slug="rotate-pdf"
      fallbackFileName="rotated.pdf"
      options={{ angle, ranges: ranges.trim() }}
      renderChildren={(files) => {
        const firstFile = files[0];
        return (
          <div className="space-y-4">
            <Field>
              <FieldLabel>Rotation angle (clockwise)</FieldLabel>
              <ToggleGroup
                value={[String(angle)]}
                onValueChange={(values) => {
                  const next = values[0];
                  if (next === '90') setAngle(90);
                  if (next === '180') setAngle(180);
                  if (next === '270') setAngle(270);
                }}
                variant="outline"
                spacing={1}
                className="w-full"
                aria-label="Rotation angle"
              >
                <ToggleGroupItem
                  value="90"
                  className="w-full min-w-0 flex-1 pointer-coarse:min-h-11"
                >
                  90° clockwise
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="180"
                  className="w-full min-w-0 flex-1 pointer-coarse:min-h-11"
                >
                  180°
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="270"
                  className="w-full min-w-0 flex-1 pointer-coarse:min-h-11"
                >
                  270° clockwise
                </ToggleGroupItem>
              </ToggleGroup>
            </Field>

            {firstFile ? (
              <PdfThumbnailGrid
                file={firstFile}
                mode="rotate"
                previewRotation={angle}
                onSelectionChange={setRanges}
              />
            ) : null}

            <Field>
              <FieldLabel htmlFor="rotate-ranges">Pages to rotate (optional)</FieldLabel>
              <Input
                id="rotate-ranges"
                type="text"
                placeholder="All pages (or e.g. 1-3,5)"
                value={ranges}
                onChange={(event) => setRanges(event.target.value)}
              />
              <FieldDescription>
                Click thumbnails above to select specific pages, or leave blank for all pages.
              </FieldDescription>
            </Field>
          </div>
        );
      }}
    />
  );
}
