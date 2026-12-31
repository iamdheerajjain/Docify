import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ExtraToolView } from '../components/ExtraToolView';

export default function PdfToTextPage() {
  const [layout, setLayout] = useState<'layout' | 'plain'>('layout');

  return (
    <ExtraToolView slug="pdf-to-text" fallbackFileName="document.txt" options={{ layout }}>
      <Field>
        <FieldLabel>Text layout</FieldLabel>
        <ToggleGroup
          value={[layout]}
          onValueChange={(values) => {
            const next = values[0];
            if (next === 'layout' || next === 'plain') {
              setLayout(next);
            }
          }}
          variant="outline"
          spacing={1}
          className="w-full"
          aria-label="Text layout"
        >
          <ToggleGroupItem value="layout" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
            Preserve layout
          </ToggleGroupItem>
          <ToggleGroupItem value="plain" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
            Plain text
          </ToggleGroupItem>
        </ToggleGroup>
        <FieldDescription>
          Preserve layout keeps columns and spacing close to the original PDF.
        </FieldDescription>
      </Field>
    </ExtraToolView>
  );
}
