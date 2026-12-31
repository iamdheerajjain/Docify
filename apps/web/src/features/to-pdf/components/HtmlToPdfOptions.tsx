import type { HtmlToPdfOptions } from '@repo/shared';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export interface HtmlToPdfOptionsProps {
  readonly pageSize: HtmlToPdfOptions['pageSize'];
  readonly onPageSizeChange: (pageSize: HtmlToPdfOptions['pageSize']) => void;
}

export function HtmlToPdfOptionsForm({ pageSize, onPageSizeChange }: HtmlToPdfOptionsProps) {
  return (
    <div className="space-y-3">
      <Field>
        <FieldLabel>Page size</FieldLabel>
        <ToggleGroup
          value={[pageSize]}
          onValueChange={(values) => {
            const next = values[0];
            if (next === 'a4' || next === 'letter') {
              onPageSizeChange(next);
            }
          }}
          variant="outline"
          spacing={0}
          className="w-full"
          aria-label="Page size"
        >
          <ToggleGroupItem value="a4" className="flex-1 pointer-coarse:min-h-11">
            A4
          </ToggleGroupItem>
          <ToggleGroupItem value="letter" className="flex-1 pointer-coarse:min-h-11">
            Letter
          </ToggleGroupItem>
        </ToggleGroup>
        <FieldDescription>
          Upload a single HTML file with inline styles, or a ZIP archive with index.html at the top
          level and any CSS or images it references.
        </FieldDescription>
      </Field>
    </div>
  );
}
