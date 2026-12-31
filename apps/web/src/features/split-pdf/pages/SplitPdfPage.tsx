import { getToolDefinition } from '@repo/shared';
import { AlertCircle } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  ConversionError,
  ConversionProgress,
  ConversionResult,
  FileDropzone,
  PdfThumbnailGrid,
  SelectedFileList,
  ToolPageShell,
  useConversionJob,
  useFileSelection,
} from '@/features/conversion';
import { SplitOptions } from '../components/SplitOptions';
import { useSplitOptions } from '../hooks/useSplitOptions';

const SPLIT_TOOL = getToolDefinition('split-pdf');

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

export default function SplitPdfPage() {
  const selection = useFileSelection(SPLIT_TOOL);
  const splitOptions = useSplitOptions();
  const job = useConversionJob(selection.items.length > 0);

  const statusMessage = getStatusMessage(
    job.state.status,
    job.state.status === 'uploading' ? job.state.percent : undefined,
  );

  const handleSubmit = (): void => {
    const fileItem = selection.items[0];
    if (!fileItem) {
      return;
    }
    const options = splitOptions.buildOptions();
    if (!options) {
      return;
    }
    job.start({
      path: '/split-pdf',
      files: [fileItem.file],
      options,
      fallbackFileName: options.mode === 'all' ? 'split-pages.zip' : 'split.pdf',
    });
  };

  const handleReset = (): void => {
    job.reset();
    selection.clearFiles();
  };

  const activeFile = selection.items[0]?.file ?? null;

  return (
    <ToolPageShell tool={SPLIT_TOOL} statusMessage={statusMessage}>
      {selection.validationError ? (
        <Alert className="border-foreground/40">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{selection.validationError}</AlertDescription>
        </Alert>
      ) : null}

      {job.state.status === 'idle' ? (
        <FileDropzone tool={SPLIT_TOOL} onFilesSelected={selection.addFiles} />
      ) : null}

      {job.state.status === 'selected' ? (
        <div className="space-y-4">
          <SelectedFileList items={selection.items} onRemove={selection.removeFile} />
          <SplitOptions
            mode={splitOptions.mode}
            ranges={splitOptions.ranges}
            rangeError={splitOptions.rangeError}
            onModeChange={splitOptions.setMode}
            onRangesChange={splitOptions.setRanges}
          />
          {activeFile && splitOptions.mode === 'ranges' ? (
            <PdfThumbnailGrid
              file={activeFile}
              mode="split"
              onSelectionChange={(next) => {
                if (next) splitOptions.setRanges(next);
              }}
            />
          ) : null}
          <Button
            type="button"
            size="lg"
            onClick={handleSubmit}
            className="w-full pointer-coarse:min-h-11"
          >
            {SPLIT_TOOL.actionLabel}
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
          <SelectedFileList items={selection.items} onRemove={selection.removeFile} />
          <SplitOptions
            mode={splitOptions.mode}
            ranges={splitOptions.ranges}
            rangeError={splitOptions.rangeError}
            onModeChange={splitOptions.setMode}
            onRangesChange={splitOptions.setRanges}
          />
        </div>
      ) : null}
    </ToolPageShell>
  );
}
