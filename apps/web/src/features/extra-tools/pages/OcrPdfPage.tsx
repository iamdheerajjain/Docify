import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ExtraToolView } from '../components/ExtraToolView';

export default function OcrPdfPage() {
  const [ocrType, setOcrType] = useState<'searchable_image' | 'searchable_image_exact'>(
    'searchable_image',
  );

  return (
    <ExtraToolView
      slug="ocr-pdf"
      fallbackFileName="searchable.pdf"
      options={{ ocrLocale: 'en-US', ocrType }}
    >
      <Field>
        <FieldLabel>OCR mode</FieldLabel>
        <ToggleGroup
          value={[ocrType]}
          onValueChange={(values) => {
            const next = values[0];
            if (next === 'searchable_image' || next === 'searchable_image_exact') {
              setOcrType(next);
            }
          }}
          variant="outline"
          spacing={1}
          className="w-full"
          aria-label="OCR mode"
        >
          <ToggleGroupItem
            value="searchable_image"
            className="w-full min-w-0 flex-1 pointer-coarse:min-h-11"
          >
            Searchable image
          </ToggleGroupItem>
          <ToggleGroupItem
            value="searchable_image_exact"
            className="w-full min-w-0 flex-1 pointer-coarse:min-h-11"
          >
            Preserve exact look
          </ToggleGroupItem>
        </ToggleGroup>
        <FieldDescription>
          Adds a selectable text layer to scanned PDFs via Adobe PDF Services.
        </FieldDescription>
      </Field>
    </ExtraToolView>
  );
}
