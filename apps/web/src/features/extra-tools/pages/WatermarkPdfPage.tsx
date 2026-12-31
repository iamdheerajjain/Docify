import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ExtraToolView } from '../components/ExtraToolView';

export default function WatermarkPdfPage() {
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [headerText, setHeaderText] = useState('');
  const [footerText, setFooterText] = useState('');
  const [addPageNumbers, setAddPageNumbers] = useState(true);
  const [opacity, setOpacity] = useState(0.25);

  const safeOpacity = Math.min(0.8, Math.max(0.1, Number.isFinite(opacity) ? opacity : 0.25));
  const hasContent =
    watermarkText.trim().length > 0 ||
    headerText.trim().length > 0 ||
    footerText.trim().length > 0 ||
    addPageNumbers;

  const footerPreviewParts: string[] = [];
  if (footerText.trim()) footerPreviewParts.push(footerText.trim());
  if (addPageNumbers) footerPreviewParts.push('Page 1 of N');

  return (
    <ExtraToolView
      slug="watermark-pdf"
      fallbackFileName="watermarked.pdf"
      submitDisabled={!hasContent}
      options={{
        watermarkText: watermarkText.trim(),
        headerText: headerText.trim(),
        footerText: footerText.trim(),
        addPageNumbers,
        opacity: safeOpacity,
      }}
    >
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-[1fr_200px]">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="wm-text">Watermark text (optional)</FieldLabel>
                <Input
                  id="wm-text"
                  type="text"
                  placeholder="e.g. CONFIDENTIAL"
                  value={watermarkText}
                  onChange={(event) => setWatermarkText(event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="wm-opacity">Opacity (0.1–0.8)</FieldLabel>
                <Input
                  id="wm-opacity"
                  type="number"
                  step={0.05}
                  min={0.1}
                  max={0.8}
                  value={opacity}
                  onChange={(event) => setOpacity(Number(event.target.value))}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="wm-header">Header text (optional)</FieldLabel>
                <Input
                  id="wm-header"
                  type="text"
                  placeholder="Top center header"
                  value={headerText}
                  onChange={(event) => setHeaderText(event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="wm-footer">Footer text (optional)</FieldLabel>
                <Input
                  id="wm-footer"
                  type="text"
                  placeholder="Bottom center footer"
                  value={footerText}
                  onChange={(event) => setFooterText(event.target.value)}
                />
              </Field>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={addPageNumbers}
                onChange={(event) => setAddPageNumbers(event.target.checked)}
                className="accent-foreground size-4"
              />
              Add page numbers (Page 1 of N)
            </label>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <span className="text-muted-foreground text-xs font-medium">Live preview</span>
            <div
              aria-label="Watermark live preview"
              className="relative flex aspect-[210/297] w-full max-w-[200px] flex-col justify-between overflow-hidden rounded border bg-white p-3 text-zinc-900 shadow-xs"
            >
              <div className="truncate text-center text-[8px] text-zinc-600">
                {headerText.trim() || '\u00a0'}
              </div>

              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                {watermarkText.trim() ? (
                  <span
                    style={{ opacity: safeOpacity, transform: 'rotate(-35deg)' }}
                    className="text-lg font-bold tracking-wider whitespace-nowrap text-zinc-900"
                  >
                    {watermarkText.trim()}
                  </span>
                ) : null}
              </div>

              <div className="truncate text-center text-[8px] text-zinc-600">
                {footerPreviewParts.join('  •  ') || '\u00a0'}
              </div>
            </div>
          </div>
        </div>

        <FieldDescription>
          Generates a transparent overlay with pdfkit and stamps it onto every page via qpdf.
        </FieldDescription>
      </div>
    </ExtraToolView>
  );
}
