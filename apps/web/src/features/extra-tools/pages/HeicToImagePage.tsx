import { getToolDefinition } from '@repo/shared';
import { AlertCircle, Download, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  FileDropzone,
  formatBytes,
  SelectedFileList,
  ToolPageShell,
  useFileSelection,
} from '@/features/conversion';

type TargetMime = 'image/jpeg' | 'image/png';

export default function HeicToImagePage() {
  const tool = getToolDefinition('heic-to-image');
  const selection = useFileSelection(tool);
  const activeFile = selection.items[0]?.file ?? null;

  const [format, setFormat] = useState<TargetMime>('image/jpeg');
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ url: string; sizeBytes: number; ext: string } | null>(
    null,
  );

  useEffect(() => {
    const url = result?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [result?.url]);

  const handleConvert = async () => {
    if (!activeFile) return;
    setConverting(true);
    setError(null);
    setResult(null);
    try {
      const mod = await import('heic2any');
      const heic2any = mod.default;
      const converted = await heic2any({
        blob: activeFile,
        toType: format,
        quality: 0.9,
      });
      const blob = Array.isArray(converted) ? converted[0] : converted;
      if (!blob) {
        throw new Error('Conversion returned an empty file.');
      }
      setResult({
        url: URL.createObjectURL(blob),
        sizeBytes: blob.size,
        ext: format === 'image/png' ? 'png' : 'jpg',
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not decode this HEIC/HEIF file. Make sure it is a valid iPhone photo.',
      );
    } finally {
      setConverting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    selection.clearFiles();
  };

  const baseName = activeFile ? activeFile.name.replace(/\.[^.]+$/, '') || 'photo' : 'photo';

  return (
    <ToolPageShell
      tool={tool}
      statusMessage={converting ? 'Converting locally' : result ? 'Ready' : ''}
    >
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

          <Field>
            <FieldLabel>Target format</FieldLabel>
            <ToggleGroup
              value={[format]}
              onValueChange={(values) => {
                const next = values[0];
                if (next === 'image/jpeg' || next === 'image/png') setFormat(next);
              }}
              variant="outline"
              spacing={1}
              className="w-full"
            >
              <ToggleGroupItem value="image/jpeg" className="flex-1">
                JPG
              </ToggleGroupItem>
              <ToggleGroupItem value="image/png" className="flex-1">
                PNG
              </ToggleGroupItem>
            </ToggleGroup>
          </Field>

          {!result ? (
            <Button
              type="button"
              size="lg"
              disabled={converting}
              onClick={() => void handleConvert()}
              className="w-full"
            >
              {converting ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
              {converting ? 'Decoding HEIC locally…' : tool.actionLabel}
            </Button>
          ) : (
            <div className="space-y-3 rounded-2xl border p-4">
              <div className="text-muted-foreground text-xs">
                Converted locally: <strong>{formatBytes(result.sizeBytes)}</strong>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <a
                  href={result.url}
                  download={`${baseName}.${result.ext}`}
                  className="bg-foreground text-background hover:bg-foreground/90 inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors"
                >
                  <Download className="size-4" />
                  Download {result.ext.toUpperCase()}
                </a>
                <Button type="button" variant="outline" onClick={handleReset} className="flex-1">
                  Convert another
                </Button>
              </div>
            </div>
          )}

          <FieldDescription>
            Decoded via WebAssembly (heic2any) directly inside your browser - zero server upload.
          </FieldDescription>
        </div>
      )}
    </ToolPageShell>
  );
}
