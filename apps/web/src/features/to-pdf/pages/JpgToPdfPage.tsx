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
import { ImageOrderList } from '../components/ImageOrderList';
import { ImageToPdfOptionsForm } from '../components/ImageToPdfOptions';
import { useImageOrder } from '../hooks/useImageOrder';
import { useImageToPdfOptions } from '../hooks/useImageToPdfOptions';

const JPG_TO_PDF_TOOL = getToolDefinition('jpg-to-pdf');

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

export default function JpgToPdfPage() {
  const selection = useFileSelection(JPG_TO_PDF_TOOL);
  const order = useImageOrder(selection.items, selection.replaceItems);
  const imageOptions = useImageToPdfOptions();
  const job = useConversionJob(selection.items.length > 0);

  const statusMessage = getStatusMessage(
    job.state.status,
    job.state.status === 'uploading' ? job.state.percent : undefined,
  );

  const handleSubmit = (): void => {
    if (selection.items.length < JPG_TO_PDF_TOOL.minFiles) {
      return;
    }
    job.start({
      path: '/to-pdf/jpg-to-pdf',
      files: selection.items.map((item) => item.file),
      options: imageOptions.buildOptions(),
      fallbackFileName: 'images.pdf',
    });
  };

  const handleReset = (): void => {
    job.reset();
    selection.clearFiles();
  };

  return (
    <ToolPageShell tool={JPG_TO_PDF_TOOL} statusMessage={statusMessage}>
      {selection.validationError ? (
        <Alert className="border-foreground/40">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{selection.validationError}</AlertDescription>
        </Alert>
      ) : null}

      {job.state.status === 'idle' ? (
        <FileDropzone tool={JPG_TO_PDF_TOOL} onFilesSelected={selection.addFiles} />
      ) : null}

      {job.state.status === 'selected' ? (
        <div className="space-y-4">
          <ImageOrderList
            items={selection.items}
            onMoveUp={order.moveUp}
            onMoveDown={order.moveDown}
            onRemove={selection.removeFile}
          />
          <FileDropzone tool={JPG_TO_PDF_TOOL} onFilesSelected={selection.addFiles} compact />
          <ImageToPdfOptionsForm
            options={imageOptions.options}
            onPageSizeChange={imageOptions.setPageSize}
            onOrientationChange={imageOptions.setOrientation}
            onMarginChange={imageOptions.setMargin}
          />
          <Button
            type="button"
            size="lg"
            onClick={handleSubmit}
            className="w-full pointer-coarse:min-h-11"
          >
            {JPG_TO_PDF_TOOL.actionLabel}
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
          <ImageOrderList
            items={selection.items}
            onMoveUp={order.moveUp}
            onMoveDown={order.moveDown}
            onRemove={selection.removeFile}
          />
          <ImageToPdfOptionsForm
            options={imageOptions.options}
            onPageSizeChange={imageOptions.setPageSize}
            onOrientationChange={imageOptions.setOrientation}
            onMarginChange={imageOptions.setMargin}
          />
        </div>
      ) : null}
    </ToolPageShell>
  );
}
