import { getToolDefinition, type RedactionBox } from '@repo/shared';
import { AlertCircle, Download, Loader2, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { env } from '@/config/env';
import {
  FileDropzone,
  SelectedFileList,
  ToolPageShell,
  useFileSelection,
} from '@/features/conversion';

interface DragState {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

export default function RedactPdfPage() {
  const tool = getToolDefinition('redact-pdf');
  const selection = useFileSelection(tool);
  const [pageNumber, setPageNumber] = useState(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [boxes, setBoxes] = useState<RedactionBox[]>([]);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const activeFile = selection.items[0]?.file ?? null;

  useEffect(() => {
    if (!activeFile) {
      return;
    }
    let cancelled = false;
    let objectUrl: string | null = null;
    const controller = new AbortController();
    const loadPreview = async () => {
      setLoadingPreview(true);
      setError(null);
      try {
        const formData = new FormData();
        formData.append('files', activeFile);
        formData.append('options', JSON.stringify({ page: pageNumber, dpi: 96 }));
        const response = await fetch(`${env.apiBaseUrl}/tools/pdf-page-preview`, {
          method: 'POST',
          body: formData,
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error('Could not render page preview.');
        }
        const blob = await response.blob();
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      } catch (err) {
        if (!cancelled && !(err instanceof DOMException && err.name === 'AbortError')) {
          setError(err instanceof Error ? err.message : 'Could not render page preview.');
        }
      } finally {
        if (!cancelled) setLoadingPreview(false);
      }
    };
    void loadPreview();
    return () => {
      cancelled = true;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [activeFile, pageNumber]);

  const toNormalized = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!previewUrl) return;
    const pt = toNormalized(event.clientX, event.clientY);
    setDrag({ startX: pt.x, startY: pt.y, currentX: pt.x, currentY: pt.y });
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const pt = toNormalized(event.clientX, event.clientY);
    setDrag((prev) => (prev ? { ...prev, currentX: pt.x, currentY: pt.y } : null));
  };

  const handlePointerUp = () => {
    if (!drag) return;
    const x = Math.min(drag.startX, drag.currentX);
    const y = Math.min(drag.startY, drag.currentY);
    const width = Math.abs(drag.currentX - drag.startX);
    const height = Math.abs(drag.currentY - drag.startY);
    if (width >= 0.01 && height >= 0.01) {
      setBoxes((prev) => [...prev, { page: pageNumber, x, y, width, height }]);
      setDownloadUrl(null);
    }
    setDrag(null);
  };

  const handleApply = async () => {
    if (!activeFile || boxes.length === 0) return;
    setApplying(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('files', activeFile);
      formData.append('options', JSON.stringify({ boxes, dpi: 150 }));
      const response = await fetch(`${env.apiBaseUrl}/tools/redact-pdf`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(body?.error?.message ?? 'Redaction failed.');
      }
      const blob = await response.blob();
      setDownloadUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Redaction failed.');
    } finally {
      setApplying(false);
    }
  };

  const handleReset = () => {
    setDownloadUrl(null);
    setPreviewUrl(null);
    setBoxes([]);
    setPageNumber(1);
    setError(null);
    selection.clearFiles();
  };

  const pageBoxes = boxes
    .map((box, index) => ({ box, index }))
    .filter((entry) => entry.box.page === pageNumber);

  return (
    <ToolPageShell tool={tool} statusMessage={applying ? 'Applying redactions' : ''}>
      {selection.validationError || error ? (
        <Alert className="border-foreground/40">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{selection.validationError ?? error}</AlertDescription>
        </Alert>
      ) : null}

      {selection.items.length === 0 ? (
        <FileDropzone
          tool={tool}
          onFilesSelected={(files) => {
            setBoxes([]);
            setPageNumber(1);
            setDownloadUrl(null);
            selection.addFiles(files);
          }}
        />
      ) : (
        <SelectedFileList items={selection.items} onRemove={handleReset} />
      )}

      {activeFile ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <Field className="w-28">
              <FieldLabel htmlFor="redact-page">Page</FieldLabel>
              <Input
                id="redact-page"
                type="number"
                min={1}
                value={pageNumber}
                onChange={(event) => setPageNumber(Math.max(1, Number(event.target.value) || 1))}
              />
            </Field>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setBoxes((prev) => [
                  ...prev,
                  { page: pageNumber, x: 0.1, y: 0.1, width: 0.35, height: 0.08 },
                ]);
                setDownloadUrl(null);
              }}
            >
              Add Sample Box
            </Button>
            {boxes.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setBoxes([]);
                  setDownloadUrl(null);
                }}
              >
                <Trash2 className="mr-1.5 size-3.5" />
                Clear all ({boxes.length})
              </Button>
            ) : null}
          </div>

          <FieldDescription>
            Click and drag on the preview to draw blackout boxes. Output pages are rasterized so
            hidden text cannot be copied.
          </FieldDescription>

          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="bg-muted relative mx-auto max-w-xl cursor-crosshair touch-none overflow-hidden rounded-2xl border select-none"
          >
            {loadingPreview ? (
              <div className="text-muted-foreground flex h-64 items-center justify-center text-sm">
                <Loader2 className="mr-2 size-4 animate-spin" />
                Rendering page {pageNumber}…
              </div>
            ) : previewUrl ? (
              <img
                src={previewUrl}
                alt={`PDF page ${pageNumber}`}
                draggable={false}
                className="block w-full"
              />
            ) : null}

            {pageBoxes.map(({ box, index }) => (
              <button
                key={index}
                type="button"
                aria-label={`Remove redaction box ${index + 1}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setBoxes((prev) => prev.filter((_, i) => i !== index));
                }}
                style={{
                  left: `${box.x * 100}%`,
                  top: `${box.y * 100}%`,
                  width: `${box.width * 100}%`,
                  height: `${box.height * 100}%`,
                }}
                className="absolute bg-black/90 hover:ring-2 hover:ring-red-500"
              />
            ))}

            {drag ? (
              <div
                style={{
                  left: `${Math.min(drag.startX, drag.currentX) * 100}%`,
                  top: `${Math.min(drag.startY, drag.currentY) * 100}%`,
                  width: `${Math.abs(drag.currentX - drag.startX) * 100}%`,
                  height: `${Math.abs(drag.currentY - drag.startY) * 100}%`,
                }}
                className="pointer-events-none absolute border border-red-500 bg-black/70"
              />
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={applying || boxes.length === 0}
              onClick={() => void handleApply()}
            >
              {applying ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
              {tool.actionLabel} ({boxes.length})
            </Button>
            {downloadUrl ? (
              <a
                href={downloadUrl}
                download="redacted.pdf"
                className="border-input bg-background hover:bg-accent hover:text-accent-foreground inline-flex h-9 items-center justify-center rounded-full border px-4 text-sm font-medium shadow-xs transition-colors"
              >
                <Download className="mr-2 size-4" />
                Download Redacted PDF
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </ToolPageShell>
  );
}
