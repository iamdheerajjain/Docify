import { getToolDefinition } from '@repo/shared';
import { AlertCircle } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  ConversionError,
  ConversionProgress,
  ConversionResult,
  FileDropzone,
  ToolPageShell,
  useConversionJob,
  useFileSelection,
} from '@/features/conversion';
import { MergeOrderList } from '../components/MergeOrderList';
import { useFileOrder } from '../hooks/useFileOrder';

const MERGE_TOOL = getToolDefinition('merge-pdf');

function getStatusMessage(status: string, percent?: number): string {
  switch (status) {
    case 'uploading':
      return `Uploading ${percent ?? 0} percent`;
    case 'converting':
      return 'Converting your file';
    case 'done':
      return 'Conversion complete. Ready to download.';
    case 'error':
      return 'Conversion failed.';
    default:
      return '';
  }
}

export default function MergePdfPage() {
  const selection = useFileSelection(MERGE_TOOL);
  const order = useFileOrder(selection.items, selection.replaceItems);
  const job = useConversionJob(selection.items.length > 0);

  const canMerge = selection.items.length >= MERGE_TOOL.minFiles;
  const statusMessage = getStatusMessage(
    job.state.status,
    job.state.status === 'uploading' ? job.state.percent : undefined,
  );

  const handleSubmit = (): void => {
    if (!canMerge) {
      return;
    }
    job.start({
      path: '/merge-pdf',
      files: selection.items.map((item) => item.file),
      fallbackFileName: 'merged.pdf',
    });
  };

  const handleReset = (): void => {
    job.reset();
    selection.clearFiles();
  };

  return (
    <ToolPageShell tool={MERGE_TOOL} statusMessage={statusMessage}>
      {selection.validationError ? (
        <Alert className="border-foreground/40">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{selection.validationError}</AlertDescription>
        </Alert>
      ) : null}

      {job.state.status === 'idle' ? (
        <FileDropzone tool={MERGE_TOOL} onFilesSelected={selection.addFiles} />
      ) : null}

      {job.state.status === 'selected' ? (
        <div className="space-y-4">
          <MergeOrderList
            items={selection.items}
            onMoveUp={order.moveUp}
            onMoveDown={order.moveDown}
            onRemove={selection.removeFile}
          />
          <FileDropzone tool={MERGE_TOOL} onFilesSelected={selection.addFiles} compact />
          {!canMerge ? (
            <p className="text-muted-foreground text-sm">Add at least two PDF files to merge.</p>
          ) : null}
          <Button
            type="button"
            size="lg"
            disabled={!canMerge}
            onClick={handleSubmit}
            className="w-full pointer-coarse:min-h-11"
          >
            {MERGE_TOOL.actionLabel}
          </Button>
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
          <MergeOrderList
            items={selection.items}
            onMoveUp={order.moveUp}
            onMoveDown={order.moveDown}
            onRemove={selection.removeFile}
          />
        </div>
      ) : null}
    </ToolPageShell>
  );
}
