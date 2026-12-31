import { getToolDefinition } from '@repo/shared';
import { AlertCircle } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  ConversionError,
  ConversionProgress,
  ConversionResult,
  FileDropzone,
  SelectedFileList,
  ToolPageShell,
  useConversionJob,
  useFileSelection,
} from '@/features/conversion';
import { CompressionLevelPicker } from '../components/CompressionLevelPicker';
import { SizeComparison } from '../components/SizeComparison';
import { useCompressionOptions } from '../hooks/useCompressionOptions';

const COMPRESS_TOOL = getToolDefinition('compress-pdf');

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

function getFallbackCompressedName(originalName: string): string {
  const dotIndex = originalName.lastIndexOf('.');
  const base = dotIndex > 0 ? originalName.slice(0, dotIndex) : originalName;
  return `${base}-compressed.pdf`;
}

export default function CompressPdfPage() {
  const selection = useFileSelection(COMPRESS_TOOL);
  const compressionOptions = useCompressionOptions();
  const job = useConversionJob(selection.items.length > 0);

  const selectedItem = selection.items[0];
  const statusMessage = getStatusMessage(
    job.state.status,
    job.state.status === 'uploading' ? job.state.percent : undefined,
  );

  const handleSubmit = (): void => {
    if (!selectedItem) {
      return;
    }
    job.start({
      path: '/compress-pdf',
      files: [selectedItem.file],
      options: compressionOptions.buildOptions(),
      fallbackFileName: getFallbackCompressedName(selectedItem.file.name),
    });
  };

  const handleReset = (): void => {
    job.reset();
    selection.clearFiles();
  };

  return (
    <ToolPageShell tool={COMPRESS_TOOL} statusMessage={statusMessage}>
      {selection.validationError ? (
        <Alert className="border-foreground/40">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{selection.validationError}</AlertDescription>
        </Alert>
      ) : null}

      {job.state.status === 'idle' ? (
        <FileDropzone tool={COMPRESS_TOOL} onFilesSelected={selection.addFiles} />
      ) : null}

      {job.state.status === 'selected' ? (
        <div className="space-y-4">
          <SelectedFileList items={selection.items} onRemove={selection.removeFile} />
          <CompressionLevelPicker
            level={compressionOptions.level}
            onChange={compressionOptions.setLevel}
            engine={compressionOptions.engine}
            onEngineChange={compressionOptions.setEngine}
          />
          <Button
            type="button"
            size="lg"
            onClick={handleSubmit}
            className="w-full pointer-coarse:min-h-11"
          >
            {COMPRESS_TOOL.actionLabel}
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
        <div className="space-y-4">
          {selectedItem ? (
            <SizeComparison
              originalBytes={selectedItem.file.size}
              compressedBytes={job.state.result.sizeBytes}
            />
          ) : null}
          <ConversionResult result={job.state.result} onReset={handleReset} />
        </div>
      ) : null}

      {job.state.status === 'error' ? (
        <div className="space-y-4">
          <ConversionError error={job.state.error} onRetry={handleSubmit} />
          <SelectedFileList items={selection.items} onRemove={selection.removeFile} />
          <CompressionLevelPicker
            level={compressionOptions.level}
            onChange={compressionOptions.setLevel}
            engine={compressionOptions.engine}
            onEngineChange={compressionOptions.setEngine}
          />
        </div>
      ) : null}
    </ToolPageShell>
  );
}
