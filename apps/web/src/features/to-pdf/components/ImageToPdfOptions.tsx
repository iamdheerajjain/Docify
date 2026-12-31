import type { ImageToPdfOptions } from '@repo/shared';

import { Field, FieldLabel } from '@/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export interface ImageToPdfOptionsProps {
  readonly options: ImageToPdfOptions;
  readonly onPageSizeChange: (pageSize: ImageToPdfOptions['pageSize']) => void;
  readonly onOrientationChange: (orientation: ImageToPdfOptions['orientation']) => void;
  readonly onMarginChange: (margin: ImageToPdfOptions['margin']) => void;
}

export function ImageToPdfOptionsForm({
  options,
  onPageSizeChange,
  onOrientationChange,
  onMarginChange,
}: ImageToPdfOptionsProps) {
  return (
    <div className="space-y-4">
      <Field>
        <FieldLabel>Page size</FieldLabel>
        <ToggleGroup
          value={[options.pageSize]}
          onValueChange={(values) => {
            const next = values[0];
            if (next === 'fit' || next === 'a4') {
              onPageSizeChange(next);
            }
          }}
          variant="outline"
          spacing={1}
          className="xs:flex-row w-full flex-col"
          aria-label="Page size"
        >
          <ToggleGroupItem value="fit" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
            Fit to image
          </ToggleGroupItem>
          <ToggleGroupItem value="a4" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
            A4
          </ToggleGroupItem>
        </ToggleGroup>
      </Field>

      <Field>
        <FieldLabel>Orientation</FieldLabel>
        <ToggleGroup
          value={[options.orientation]}
          onValueChange={(values) => {
            const next = values[0];
            if (next === 'auto' || next === 'portrait' || next === 'landscape') {
              onOrientationChange(next);
            }
          }}
          variant="outline"
          spacing={1}
          className="xs:flex-row w-full flex-col"
          aria-label="Orientation"
        >
          <ToggleGroupItem value="auto" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
            Auto
          </ToggleGroupItem>
          <ToggleGroupItem
            value="portrait"
            className="w-full min-w-0 flex-1 pointer-coarse:min-h-11"
          >
            Portrait
          </ToggleGroupItem>
          <ToggleGroupItem
            value="landscape"
            className="w-full min-w-0 flex-1 pointer-coarse:min-h-11"
          >
            Landscape
          </ToggleGroupItem>
        </ToggleGroup>
      </Field>

      <Field>
        <FieldLabel>Margin</FieldLabel>
        <ToggleGroup
          value={[options.margin]}
          onValueChange={(values) => {
            const next = values[0];
            if (next === 'none' || next === 'small') {
              onMarginChange(next);
            }
          }}
          variant="outline"
          spacing={1}
          className="xs:flex-row w-full flex-col"
          aria-label="Margin"
        >
          <ToggleGroupItem value="none" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
            None
          </ToggleGroupItem>
          <ToggleGroupItem value="small" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
            Small
          </ToggleGroupItem>
        </ToggleGroup>
      </Field>
    </div>
  );
}
