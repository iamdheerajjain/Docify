import { IMAGE_CONVERTER_FORMATS, type ImageConverterFormat } from '@repo/shared';
import { useEffect, useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { formatBytes } from '@/features/conversion';
import { ExtraToolView } from '../components/ExtraToolView';

const FORMAT_LABELS: Readonly<Record<ImageConverterFormat, string>> = {
  jpg: 'JPG',
  png: 'PNG',
  webp: 'WebP',
  avif: 'AVIF',
  tiff: 'TIFF',
};

function isImageFormat(value: string | undefined): value is ImageConverterFormat {
  return (
    value === 'jpg' || value === 'png' || value === 'webp' || value === 'avif' || value === 'tiff'
  );
}

interface PreviewStats {
  readonly originalUrl: string;
  readonly originalWidth: number;
  readonly originalHeight: number;
  readonly targetWidth: number;
  readonly targetHeight: number;
  readonly estimatedBytes: number | null;
}

function ImageLivePreview({
  file,
  format,
  quality,
  maxWidth,
}: {
  readonly file: File;
  readonly format: ImageConverterFormat;
  readonly quality: number;
  readonly maxWidth: number | undefined;
}) {
  const [stats, setStats] = useState<PreviewStats | null>(null);

  useEffect(() => {
    let cancelled = false;
    const originalUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const targetWidth = maxWidth && maxWidth < img.naturalWidth ? maxWidth : img.naturalWidth;
      const targetHeight = Math.max(
        1,
        Math.round((img.naturalHeight * targetWidth) / Math.max(1, img.naturalWidth)),
      );

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setStats({
          originalUrl,
          originalWidth: img.naturalWidth,
          originalHeight: img.naturalHeight,
          targetWidth,
          targetHeight,
          estimatedBytes: null,
        });
        return;
      }
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      const mime =
        format === 'jpg'
          ? 'image/jpeg'
          : format === 'webp'
            ? 'image/webp'
            : format === 'png'
              ? 'image/png'
              : null;
      if (!mime) {
        setStats({
          originalUrl,
          originalWidth: img.naturalWidth,
          originalHeight: img.naturalHeight,
          targetWidth,
          targetHeight,
          estimatedBytes: null,
        });
        return;
      }
      canvas.toBlob(
        (blob) => {
          if (cancelled) return;
          setStats({
            originalUrl,
            originalWidth: img.naturalWidth,
            originalHeight: img.naturalHeight,
            targetWidth,
            targetHeight,
            estimatedBytes: blob ? blob.size : null,
          });
        },
        mime,
        quality / 100,
      );
    };
    img.src = originalUrl;

    return () => {
      cancelled = true;
      URL.revokeObjectURL(originalUrl);
    };
  }, [file, format, quality, maxWidth]);

  if (!stats) return null;

  return (
    <div
      aria-label="Image conversion preview"
      className="flex flex-wrap items-center gap-4 rounded-2xl border p-3 text-xs"
    >
      <img
        src={stats.originalUrl}
        alt="Selected preview"
        className="size-16 rounded-xl border object-cover"
      />
      <div className="space-y-1">
        <div>
          <span className="text-muted-foreground">Original:</span>{' '}
          <strong>
            {stats.originalWidth} × {stats.originalHeight}px ({formatBytes(file.size)})
          </strong>
        </div>
        <div>
          <span className="text-muted-foreground">Output estimate:</span>{' '}
          <strong>
            {stats.targetWidth} × {stats.targetHeight}px {FORMAT_LABELS[format]}
            {stats.estimatedBytes !== null ? ` (~${formatBytes(stats.estimatedBytes)})` : ''}
          </strong>
        </div>
      </div>
    </div>
  );
}

export default function ImageConverterPage() {
  const [format, setFormat] = useState<ImageConverterFormat>('webp');
  const [quality, setQuality] = useState<number>(85);
  const [maxWidthText, setMaxWidthText] = useState<string>('');

  const parsedWidth = maxWidthText.trim() ? Number.parseInt(maxWidthText.trim(), 10) : undefined;
  const validWidth =
    parsedWidth !== undefined &&
    Number.isInteger(parsedWidth) &&
    parsedWidth >= 16 &&
    parsedWidth <= 8000
      ? parsedWidth
      : undefined;

  const safeQuality = Math.min(100, Math.max(10, Number.isFinite(quality) ? quality : 85));

  const options = {
    format,
    quality: safeQuality,
    ...(validWidth !== undefined ? { maxWidth: validWidth } : {}),
  };

  return (
    <ExtraToolView
      slug="image-converter"
      fallbackFileName={`converted.${format}`}
      options={options}
      renderChildren={(files) => {
        const firstFile = files[0];
        return (
          <div className="space-y-4">
            {firstFile ? (
              <ImageLivePreview
                file={firstFile}
                format={format}
                quality={safeQuality}
                maxWidth={validWidth}
              />
            ) : null}

            <Field>
              <FieldLabel>Target format</FieldLabel>
              <ToggleGroup
                value={[format]}
                onValueChange={(values) => {
                  const next = values[0];
                  if (isImageFormat(next)) {
                    setFormat(next);
                  }
                }}
                variant="outline"
                spacing={1}
                className="w-full"
                aria-label="Target format"
              >
                {IMAGE_CONVERTER_FORMATS.map((option) => (
                  <ToggleGroupItem
                    key={option}
                    value={option}
                    className="w-full min-w-0 flex-1 pointer-coarse:min-h-11"
                  >
                    {FORMAT_LABELS[option]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="img-quality">Quality (10–100)</FieldLabel>
                <Input
                  id="img-quality"
                  type="number"
                  min={10}
                  max={100}
                  value={quality}
                  onChange={(event) => setQuality(Number(event.target.value))}
                />
                <FieldDescription>Applies to JPG, WebP, AVIF, and TIFF.</FieldDescription>
              </Field>

              <Field>
                <FieldLabel htmlFor="img-max-width">Max width in px (optional)</FieldLabel>
                <Input
                  id="img-max-width"
                  type="number"
                  min={16}
                  max={8000}
                  placeholder="Original width"
                  value={maxWidthText}
                  onChange={(event) => setMaxWidthText(event.target.value)}
                />
                <FieldDescription>
                  Images are never enlarged beyond their original size.
                </FieldDescription>
              </Field>
            </div>
          </div>
        );
      }}
    />
  );
}
