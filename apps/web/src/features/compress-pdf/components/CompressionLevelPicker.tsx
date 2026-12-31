import type { CompressPdfOptions } from '@repo/shared';

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldSet,
  FieldLegend,
  FieldTitle,
} from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export interface CompressionLevelPickerProps {
  readonly level: CompressPdfOptions['level'];
  readonly onChange: (level: CompressPdfOptions['level']) => void;
}

const LEVELS: readonly {
  readonly value: CompressPdfOptions['level'];
  readonly title: string;
  readonly description: string;
}[] = [
  {
    value: 'low',
    title: 'Low',
    description: 'Light compression that keeps images sharp for printing.',
  },
  {
    value: 'medium',
    title: 'Medium',
    description: 'Balanced size and quality for sharing and email.',
  },
  {
    value: 'high',
    title: 'High',
    description: 'Smallest file size. Reduces image resolution and removes extra metadata.',
  },
];

function isCompressionLevel(value: unknown): value is CompressPdfOptions['level'] {
  return value === 'low' || value === 'medium' || value === 'high';
}

export function CompressionLevelPicker({ level, onChange }: CompressionLevelPickerProps) {
  return (
    <FieldSet>
      <FieldLegend variant="label">Compression level</FieldLegend>
      <RadioGroup
        value={level}
        onValueChange={(next) => {
          if (isCompressionLevel(next)) {
            onChange(next);
          }
        }}
      >
        {LEVELS.map((option) => (
          <FieldLabel key={option.value} htmlFor={`compress-level-${option.value}`}>
            <Field orientation="horizontal">
              <RadioGroupItem value={option.value} id={`compress-level-${option.value}`} />
              <FieldContent>
                <FieldTitle>{option.title}</FieldTitle>
                <FieldDescription>{option.description}</FieldDescription>
              </FieldContent>
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
