import { OCR_LOCALES, type PdfExportOptions } from '@repo/shared';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface OcrLanguageSelectProps {
  readonly value: PdfExportOptions['ocrLocale'];
  readonly onChange: (value: PdfExportOptions['ocrLocale']) => void;
}

const LOCALE_LABELS: Readonly<Record<PdfExportOptions['ocrLocale'], string>> = {
  'en-US': 'English (US)',
  'en-GB': 'English (UK)',
  'fr-FR': 'French',
  'de-DE': 'German',
  'es-ES': 'Spanish',
  'it-IT': 'Italian',
  'pt-BR': 'Portuguese (Brazil)',
  'nl-NL': 'Dutch',
  'sv-SE': 'Swedish',
  'da-DK': 'Danish',
  'fi-FI': 'Finnish',
  'nb-NO': 'Norwegian',
  'pl-PL': 'Polish',
  'cs-CZ': 'Czech',
  'hu-HU': 'Hungarian',
  'ro-RO': 'Romanian',
  'ru-RU': 'Russian',
  'tr-TR': 'Turkish',
  'ja-JP': 'Japanese',
  'ko-KR': 'Korean',
  'zh-CN': 'Chinese (Simplified)',
  'zh-TW': 'Chinese (Traditional)',
};

function isOcrLocale(value: string): value is PdfExportOptions['ocrLocale'] {
  return (OCR_LOCALES as readonly string[]).includes(value);
}

export function OcrLanguageSelect({ value, onChange }: OcrLanguageSelectProps) {
  const handleValueChange = (next: string | null): void => {
    if (next && isOcrLocale(next)) {
      onChange(next);
    }
  };

  return (
    <Field>
      <FieldLabel htmlFor="ocr-language-select">Document language</FieldLabel>
      <Select value={value} onValueChange={handleValueChange}>
        <SelectTrigger id="ocr-language-select" className="w-full pointer-coarse:min-h-11">
          <SelectValue placeholder="Choose language">{LOCALE_LABELS[value]}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {OCR_LOCALES.map((locale) => (
            <SelectItem key={locale} value={locale}>
              {LOCALE_LABELS[locale]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription>
        Used when reading scanned pages so the exported text stays editable.
      </FieldDescription>
    </Field>
  );
}
