import { getToolDefinition, type PdfInspectionResult } from '@repo/shared';
import { AlertCircle, Download, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { env } from '@/config/env';
import {
  FileDropzone,
  SelectedFileList,
  ToolPageShell,
  useFileSelection,
} from '@/features/conversion';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function InspectPdfPage() {
  const tool = getToolDefinition('inspect-pdf');
  const selection = useFileSelection(tool);
  const [inspecting, setInspecting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<PdfInspectionResult | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState('');
  const [keywords, setKeywords] = useState('');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const handleInspect = async () => {
    const file = selection.items[0]?.file;
    if (!file) return;
    setInspecting(true);
    setError(null);
    setDownloadUrl(null);
    try {
      const formData = new FormData();
      formData.append('files', file);
      const response = await fetch(`${env.apiBaseUrl}/tools/inspect-pdf`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(body?.error?.message ?? 'Could not inspect this PDF.');
      }
      const data = (await response.json()) as PdfInspectionResult;
      setInfo(data);
      setTitle(data.title);
      setAuthor(data.author);
      setSubject(data.subject);
      setKeywords(data.keywords);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not inspect this PDF.');
    } finally {
      setInspecting(false);
    }
  };

  const handleSaveMetadata = async () => {
    const file = selection.items[0]?.file;
    if (!file) return;
    setSaving(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('files', file);
      formData.append(
        'options',
        JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          subject: subject.trim(),
          keywords: keywords.trim(),
        }),
      );
      const response = await fetch(`${env.apiBaseUrl}/tools/edit-metadata`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(body?.error?.message ?? 'Could not update PDF metadata.');
      }
      const blob = await response.blob();
      setDownloadUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update PDF metadata.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setDownloadUrl(null);
    setInfo(null);
    setError(null);
    selection.clearFiles();
  };

  return (
    <ToolPageShell
      tool={tool}
      statusMessage={inspecting ? 'Inspecting PDF' : info ? 'Inspected' : ''}
    >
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
            setInfo(null);
            setDownloadUrl(null);
            setError(null);
            selection.addFiles(files);
          }}
        />
      ) : (
        <SelectedFileList
          items={selection.items}
          onRemove={(id) => {
            setInfo(null);
            setDownloadUrl(null);
            selection.removeFile(id);
          }}
        />
      )}

      {selection.items.length > 0 && !info ? (
        <div className="flex gap-2">
          <Button type="button" disabled={inspecting} onClick={() => void handleInspect()}>
            {inspecting ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
            {tool.actionLabel}
          </Button>
          <Button type="button" variant="outline" onClick={handleReset}>
            Clear
          </Button>
        </div>
      ) : null}

      {info ? (
        <div className="space-y-6 rounded-2xl border p-5">
          <div className="grid gap-3 text-sm sm:grid-cols-2 md:grid-cols-3">
            <div>
              <span className="text-muted-foreground">Pages:</span>{' '}
              <strong>{info.pageCount}</strong>
            </div>
            <div>
              <span className="text-muted-foreground">PDF Version:</span>{' '}
              <strong>{info.pdfVersion}</strong>
            </div>
            <div>
              <span className="text-muted-foreground">File Size:</span>{' '}
              <strong>{formatBytes(info.fileSizeBytes)}</strong>
            </div>
            <div>
              <span className="text-muted-foreground">Page Size:</span>{' '}
              <strong>{info.pageSize}</strong>
            </div>
            <div>
              <span className="text-muted-foreground">Encrypted:</span>{' '}
              <strong>{info.encrypted ? 'Yes' : 'No'}</strong>
            </div>
            <div>
              <span className="text-muted-foreground">Linearized:</span>{' '}
              <strong>{info.linearized ? 'Yes' : 'No'}</strong>
            </div>
            {info.creator ? (
              <div>
                <span className="text-muted-foreground">Creator:</span>{' '}
                <strong>{info.creator}</strong>
              </div>
            ) : null}
            {info.producer ? (
              <div>
                <span className="text-muted-foreground">Producer:</span>{' '}
                <strong>{info.producer}</strong>
              </div>
            ) : null}
          </div>

          {info.fonts.length > 0 ? (
            <div className="text-sm">
              <div className="text-muted-foreground mb-1">Fonts ({info.fonts.length}):</div>
              <div className="flex flex-wrap gap-1.5">
                {info.fonts.map((font) => (
                  <span
                    key={font}
                    className="bg-muted rounded-full px-2.5 py-0.5 font-mono text-xs"
                  >
                    {font}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="space-y-4 border-t pt-4">
            <h2 className="text-sm font-medium">Edit Metadata</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="meta-title">Title</FieldLabel>
                <Input id="meta-title" value={title} onChange={(e) => setTitle(e.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor="meta-author">Author</FieldLabel>
                <Input
                  id="meta-author"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="meta-subject">Subject</FieldLabel>
                <Input
                  id="meta-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="meta-keywords">Keywords</FieldLabel>
                <Input
                  id="meta-keywords"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                />
              </Field>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                disabled={saving || info.encrypted}
                onClick={() => void handleSaveMetadata()}
              >
                {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                Save Metadata PDF
              </Button>
              {downloadUrl ? (
                <a
                  href={downloadUrl}
                  download="updated-metadata.pdf"
                  className="border-input bg-background hover:bg-accent hover:text-accent-foreground inline-flex h-9 items-center justify-center rounded-full border px-4 text-sm font-medium shadow-xs transition-colors"
                >
                  <Download className="mr-2 size-4" />
                  Download Updated PDF
                </a>
              ) : null}
              <Button type="button" variant="ghost" onClick={handleReset}>
                Start Over
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </ToolPageShell>
  );
}
