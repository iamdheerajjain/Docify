import { getToolDefinition } from '@repo/shared';
import { AlertCircle, Download, RotateCw } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  FileDropzone,
  formatBytes,
  SelectedFileList,
  ToolPageShell,
  useFileSelection,
} from '@/features/conversion';

type ExportFormat = 'image/webp' | 'image/jpeg' | 'image/png';

const FORMAT_EXT: Readonly<Record<ExportFormat, string>> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

export default function ImageEditorPage() {
  const tool = getToolDefinition('image-editor');
  const selection = useFileSelection(tool);
  const activeFile = selection.items[0]?.file ?? null;

  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);
  const [cropPercent, setCropPercent] = useState(0);
  const [maxWidthText, setMaxWidthText] = useState('');
  const [quality, setQuality] = useState(85);
  const [format, setFormat] = useState<ExportFormat>('image/webp');
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    url: string;
    width: number;
    height: number;
    sizeBytes: number;
    origWidth: number;
    origHeight: number;
  } | null>(null);

  useEffect(() => {
    if (!activeFile) {
      return;
    }
    let cancelled = false;
    let outputUrl: string | null = null;
    const sourceUrl = URL.createObjectURL(activeFile);
    const img = new Image();

    img.onload = () => {
      if (cancelled) return;
      const trimRatio = Math.min(0.4, Math.max(0, cropPercent / 100));
      const sx = Math.round(img.naturalWidth * trimRatio);
      const sy = Math.round(img.naturalHeight * trimRatio);
      const sw = Math.max(1, img.naturalWidth - sx * 2);
      const sh = Math.max(1, img.naturalHeight - sy * 2);

      const rotated = rotation === 90 || rotation === 270;
      const rawOutW = rotated ? sh : sw;
      const rawOutH = rotated ? sw : sh;

      const parsedMaxW = maxWidthText.trim() ? Number.parseInt(maxWidthText.trim(), 10) : 0;
      const scale = parsedMaxW >= 16 && parsedMaxW < rawOutW ? parsedMaxW / rawOutW : 1;
      const outW = Math.max(1, Math.round(rawOutW * scale));
      const outH = Math.max(1, Math.round(rawOutH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setError('Could not initialize canvas.');
        return;
      }

      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, outW, outH);
      }

      ctx.translate(outW / 2, outH / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      const drawW = rotated ? outH : outW;
      const drawH = rotated ? outW : outH;
      ctx.drawImage(img, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH);

      canvas.toBlob(
        (blob) => {
          if (cancelled || !blob) return;
          outputUrl = URL.createObjectURL(blob);
          setError(null);
          setPreview({
            url: outputUrl,
            width: outW,
            height: outH,
            sizeBytes: blob.size,
            origWidth: img.naturalWidth,
            origHeight: img.naturalHeight,
          });
        },
        format,
        Math.min(1, Math.max(0.1, quality / 100)),
      );
    };

    img.onerror = () => {
      if (!cancelled) setError('Could not read the selected image.');
    };

    img.src = sourceUrl;

    return () => {
      cancelled = true;
      URL.revokeObjectURL(sourceUrl);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [activeFile, rotation, cropPercent, maxWidthText, quality, format]);

  const handleReset = () => {
    setPreview(null);
    setRotation(0);
    setCropPercent(0);
    setMaxWidthText('');
    setError(null);
    selection.clearFiles();
  };

  const baseName = activeFile ? activeFile.name.replace(/\.[^.]+$/, '') || 'edited' : 'edited';
  const downloadName = `${baseName}-edited.${FORMAT_EXT[format]}`;

  return (
    <ToolPageShell tool={tool} statusMessage={preview ? 'Edited image ready' : ''}>
      {selection.validationError || error ? (
        <Alert className="border-foreground/40">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{selection.validationError ?? error}</AlertDescription>
        </Alert>
      ) : null}

      {!activeFile ? (
        <FileDropzone tool={tool} onFilesSelected={selection.addFiles} />
      ) : (
        <div className="space-y-4">
          <SelectedFileList items={selection.items} onRemove={handleReset} />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel>Output format</FieldLabel>
              <ToggleGroup
                value={[format]}
                onValueChange={(values) => {
                  const next = values[0];
                  if (next === 'image/webp' || next === 'image/jpeg' || next === 'image/png') {
                    setFormat(next);
                  }
                }}
                variant="outline"
                spacing={1}
                className="w-full"
              >
                <ToggleGroupItem value="image/webp" className="flex-1">
                  WebP
                </ToggleGroupItem>
                <ToggleGroupItem value="image/jpeg" className="flex-1">
                  JPG
                </ToggleGroupItem>
                <ToggleGroupItem value="image/png" className="flex-1">
                  PNG
                </ToggleGroupItem>
              </ToggleGroup>
            </Field>

            <Field>
              <FieldLabel>Rotate</FieldLabel>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRotation((prev) => ((prev + 90) % 360) as 0 | 90 | 180 | 270)}
                className="w-full gap-2"
              >
                <RotateCw className="size-4" />
                Rotate 90° ({rotation}°)
              </Button>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field>
              <FieldLabel htmlFor="ed-crop">Trim margin (% per side)</FieldLabel>
              <Input
                id="ed-crop"
                type="number"
                min={0}
                max={40}
                value={cropPercent}
                onChange={(e) =>
                  setCropPercent(Math.min(40, Math.max(0, Number(e.target.value) || 0)))
                }
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="ed-width">Max width (px)</FieldLabel>
              <Input
                id="ed-width"
                type="number"
                min={16}
                max={8000}
                placeholder="Original"
                value={maxWidthText}
                onChange={(e) => setMaxWidthText(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="ed-quality">Quality (10–100)</FieldLabel>
              <Input
                id="ed-quality"
                type="number"
                min={10}
                max={100}
                value={quality}
                onChange={(e) => {
                  const raw = Number(e.target.value);
                  if (!Number.isNaN(raw)) setQuality(raw);
                }}
                onBlur={() => setQuality((q) => Math.min(100, Math.max(10, q || 85)))}
              />
            </Field>
          </div>

          {preview ? (
            <div className="space-y-3 rounded-2xl border p-4">
              <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>
                  Original: {preview.origWidth} × {preview.origHeight}px (
                  {formatBytes(activeFile.size)})
                </span>
                <span className="text-foreground font-medium">
                  Output: {preview.width} × {preview.height}px ({formatBytes(preview.sizeBytes)})
                </span>
              </div>
              <div className="bg-muted flex justify-center overflow-hidden rounded-xl p-3">
                <img
                  src={preview.url}
                  alt="Edited preview"
                  className="max-h-64 max-w-full rounded-lg object-contain"
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <a
                  href={preview.url}
                  download={downloadName}
                  className="bg-foreground text-background hover:bg-foreground/90 inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors"
                >
                  <Download className="size-4" />
                  Download {FORMAT_EXT[format].toUpperCase()}
                </a>
                <Button type="button" variant="outline" onClick={handleReset} className="flex-1">
                  Choose another
                </Button>
              </div>
            </div>
          ) : null}

          <FieldDescription>
            All cropping, resizing, rotation, and compression runs via HTML Canvas inside your
            browser.
          </FieldDescription>
        </div>
      )}
    </ToolPageShell>
  );
}
