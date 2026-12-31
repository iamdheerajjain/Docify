import { getToolDefinition, type ToolSlug } from '@repo/shared';
import { AlertCircle, CheckCircle2, Download, Loader2 } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  ConversionError,
  ConversionProgress,
  ConversionResult,
  convertSingleToolFile,
  FileDropzone,
  SelectedFileList,
  ToolPageShell,
  useConversionJob,
  useFileSelection,
} from '@/features/conversion';
import { buildSimpleZipBlob } from '@/lib/simpleZip';

export interface ExtraToolViewProps {
  readonly slug: ToolSlug;
  readonly fallbackFileName: string;
  readonly options?: unknown;
  readonly submitDisabled?: boolean;
  readonly batchMode?: boolean;
  readonly children?: ReactNode;
  readonly renderChildren?: (files: readonly File[]) => ReactNode;
}

function getStatusMessage(status: string, percent?: number): string {
  switch (status) {
    case 'uploading':
      return `Uploading ${percent ?? 0} percent`;
    case 'converting':
      return 'Processing your file';
    case 'done':
      return 'Done. Ready to download.';
    case 'error':
      return 'Operation failed.';
    default:
      return '';
  }
}

export function ExtraToolView({
  slug,
  fallbackFileName,
  options,
  submitDisabled = false,
  batchMode = false,
  children,
  renderChildren,
}: ExtraToolViewProps) {
  const baseTool = getToolDefinition(slug);
  const tool = useMemo(
    () => (batchMode ? { ...baseTool, maxFiles: 20 } : baseTool),
    [baseTool, batchMode],
  );
  const selection = useFileSelection(tool);
  const job = useConversionJob(selection.items.length > 0);

  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(
    null,
  );
  const [batchError, setBatchError] = useState<string | null>(null);
  const [batchZipUrl, setBatchZipUrl] = useState<string | null>(null);

  const selectedFiles = useMemo(() => selection.items.map((item) => item.file), [selection.items]);

  const isMultiBatch = batchMode && selectedFiles.length > 1;

  const statusMessage = batchProgress
    ? `Processing ${batchProgress.current} of ${batchProgress.total}`
    : getStatusMessage(
        job.state.status,
        job.state.status === 'uploading' ? job.state.percent : undefined,
      );

  const runBatchZip = async (): Promise<void> => {
    setBatchError(null);
    if (batchZipUrl) {
      URL.revokeObjectURL(batchZipUrl);
      setBatchZipUrl(null);
    }
    const entries: { name: string; data: Uint8Array }[] = [];
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        if (!file) continue;
        setBatchProgress({ current: i + 1, total: selectedFiles.length });
        const bytes = await convertSingleToolFile(slug, file, options);
        const base = file.name.replace(/\.pdf$/i, '') || `file-${i + 1}`;
        entries.push({ name: `${base}-${slug}.pdf`, data: bytes });
      }
      const zipBlob = buildSimpleZipBlob(entries);
      setBatchZipUrl(URL.createObjectURL(zipBlob));
    } catch (err) {
      setBatchError(err instanceof Error ? err.message : 'Batch processing failed.');
    } finally {
      setBatchProgress(null);
    }
  };

  const handleSubmit = (): void => {
    if (selection.items.length === 0 || submitDisabled) {
      return;
    }
    if (isMultiBatch) {
      void runBatchZip();
      return;
    }
    job.start({
      path: `/tools/${slug}`,
      files: selectedFiles,
      ...(options !== undefined ? { options } : {}),
      fallbackFileName,
    });
  };

  const handleReset = (): void => {
    if (batchZipUrl) {
      URL.revokeObjectURL(batchZipUrl);
      setBatchZipUrl(null);
    }
    setBatchError(null);
    setBatchProgress(null);
    job.reset();
    selection.clearFiles();
  };

  const bodyContent = renderChildren ? renderChildren(selectedFiles) : children;

  return (
    <ToolPageShell tool={tool} statusMessage={statusMessage}>
      {selection.validationError || batchError ? (
        <Alert className="border-foreground/40">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{selection.validationError ?? batchError}</AlertDescription>
        </Alert>
      ) : null}

      {job.state.status === 'idle' && !batchZipUrl && !batchProgress ? (
        <FileDropzone tool={tool} onFilesSelected={selection.addFiles} />
      ) : null}

      {job.state.status === 'selected' && !batchZipUrl && !batchProgress ? (
        <div className="space-y-4">
          <SelectedFileList items={selection.items} onRemove={selection.removeFile} />
          {batchMode ? (
            <p className="text-muted-foreground text-xs">
              Batch mode enabled: drop multiple PDFs to process all of them into one ZIP download.
            </p>
          ) : null}
          {bodyContent}
          <Button
            type="button"
            size="lg"
            disabled={submitDisabled}
            onClick={handleSubmit}
            className="w-full pointer-coarse:min-h-11"
          >
            {isMultiBatch
              ? `${tool.actionLabel} (${selectedFiles.length} files → ZIP)`
              : tool.actionLabel}
          </Button>
        </div>
      ) : null}

      {batchProgress ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border p-6 text-sm">
          <Loader2 className="size-4 animate-spin" />
          <span>
            Processing {batchProgress.current} of {batchProgress.total}…
          </span>
        </div>
      ) : null}

      {batchZipUrl ? (
        <div className="border-border xs:p-6 space-y-4 rounded-2xl border p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="text-foreground size-5" aria-hidden="true" />
            <h2 className="text-base font-semibold">
              Batch complete ({selectedFiles.length} PDFs)
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={batchZipUrl}
              download={`${slug}-batch.zip`}
              className="bg-foreground text-background hover:bg-foreground/90 inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors"
            >
              <Download className="size-4" aria-hidden="true" />
              Download ZIP
            </a>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={handleReset}
              className="flex-1"
            >
              Process Another Batch
            </Button>
          </div>
        </div>
      ) : null}

      {job.state.status === 'uploading' || job.state.status === 'converting' ? (
        <ConversionProgress
          status={job.state.status}
          {...(job.state.status === 'uploading' ? { percent: job.state.percent } : {})}
          onCancel={job.cancel}
        />
      ) : null}

      {job.state.status === 'done' ? (
        <ConversionResult result={job.state.result} onReset={handleReset} />
      ) : null}

      {job.state.status === 'error' ? (
        <div className="space-y-4">
          <ConversionError error={job.state.error} onRetry={handleSubmit} />
          <SelectedFileList items={selection.items} onRemove={selection.removeFile} />
          {bodyContent}
        </div>
      ) : null}
    </ToolPageShell>
  );
}
