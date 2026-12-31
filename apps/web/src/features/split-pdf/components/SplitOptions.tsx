import type { SplitPdfOptions } from '@repo/shared';

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { describeRanges } from '../utils/describeRanges';

export interface SplitOptionsProps {
  readonly mode: SplitPdfOptions['mode'];
  readonly ranges: string;
  readonly rangeError: string | null;
  readonly onModeChange: (mode: SplitPdfOptions['mode']) => void;
  readonly onRangesChange: (value: string) => void;
}

export function SplitOptions({
  mode,
  ranges,
  rangeError,
  onModeChange,
  onRangesChange,
}: SplitOptionsProps) {
  const handleValueChange = (values: string[]): void => {
    const selected = values[0];
    if (selected === 'ranges' || selected === 'all') {
      onModeChange(selected);
    }
  };

  return (
    <div className="space-y-4">
      <Field>
        <FieldLabel>Split mode</FieldLabel>
        <ToggleGroup
          value={[mode]}
          onValueChange={handleValueChange}
          variant="outline"
          spacing={1}
          className="xs:flex-row w-full flex-col"
          aria-label="Split mode"
        >
          <ToggleGroupItem value="ranges" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
            Selected pages
          </ToggleGroupItem>
          <ToggleGroupItem value="all" className="w-full min-w-0 flex-1 pointer-coarse:min-h-11">
            Every page
          </ToggleGroupItem>
        </ToggleGroup>
      </Field>

      {mode === 'ranges' ? (
        <Field>
          <FieldLabel htmlFor="split-page-ranges">Pages to extract</FieldLabel>
          <Input
            id="split-page-ranges"
            value={ranges}
            onChange={(event) => onRangesChange(event.target.value)}
            placeholder="1-3, 5"
            autoComplete="off"
            aria-invalid={rangeError !== null}
            className="pointer-coarse:min-h-11"
          />
          {rangeError ? (
            <FieldError>{rangeError}</FieldError>
          ) : (
            <FieldDescription>{describeRanges(ranges)}</FieldDescription>
          )}
        </Field>
      ) : (
        <p className="text-muted-foreground text-sm">
          Creates one PDF per page and bundles multiple pages into a ZIP file.
        </p>
      )}
    </div>
  );
}
