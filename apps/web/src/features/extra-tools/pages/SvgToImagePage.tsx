import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ExtraToolView } from '../components/ExtraToolView';

export default function SvgToImagePage() {
  const [format, setFormat] = useState<'png' | 'jpg' | 'pdf'>('png');
  const [width, setWidth] = useState(1024);

  return (
    <ExtraToolView
      slug="svg-to-image"
      fallbackFileName={`graphic.${format}`}
      options={{
        format,
        width: Math.min(4096, Math.max(32, Number.isFinite(width) ? Math.round(width) : 1024)),
      }}
    >
      <div className="space-y-4">
        <Field>
          <FieldLabel>Output format</FieldLabel>
          <ToggleGroup
            value={[format]}
            onValueChange={(values) => {
              const next = values[0];
              if (next === 'png' || next === 'jpg' || next === 'pdf') {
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
            <ToggleGroupItem value="pdf" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
              PDF
            </ToggleGroupItem>
          </ToggleGroup>
        </Field>

        <Field>
          <FieldLabel htmlFor="svg-width">Output width (32–4096 px)</FieldLabel>
          <Input
            id="svg-width"
            type="number"
            min={32}
            max={4096}
            value={width}
            onChange={(event) => setWidth(Number(event.target.value))}
          />
          <FieldDescription>
            Active scripts and event handlers inside SVGs are rejected before rendering.
          </FieldDescription>
        </Field>
      </div>
    </ExtraToolView>
  );
}
