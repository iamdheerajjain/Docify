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
import { PdfToJpgOptionsForm } from '../components/PdfToJpgOptions';
import { usePdfToJpgOptions } from '../hooks/usePdfToJpgOptions';

const PDF_TO_JPG_TOOL = getToolDefinition('pdf-to-jpg');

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

export default function PdfToJpgPage() {
  const selection = useFileSelection(PDF_TO_JPG_TOOL);
  const jpgOptions = usePdfToJpgOptions();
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
    job.start({
      path: '/from-pdf/pdf-to-jpg',
      files: [fileItem.file],
      options: jpgOptions.buildOptions(),
      fallbackFileName: 'pdf-images.zip',
    });
  };

  const handleReset = (): void => {
    job.reset();
    selection.clearFiles();
  };

  return (
    <ToolPageShell tool={PDF_TO_JPG_TOOL} statusMessage={statusMessage}>
      {selection.validationError ? (
        <Alert className="border-foreground/40">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{selection.validationError}</AlertDescription>
        </Alert>
      ) : null}

      {job.state.status === 'idle' ? (
        <FileDropzone tool={PDF_TO_JPG_TOOL} onFilesSelected={selection.addFiles} />
      ) : null}

      {job.state.status === 'selected' ? (
        <div className="space-y-4">
          <SelectedFileList items={selection.items} onRemove={selection.removeFile} />
          <PdfToJpgOptionsForm
            dpi={jpgOptions.dpi}
            onDpiChange={jpgOptions.setDpi}
            format={jpgOptions.format}
            onFormatChange={jpgOptions.setFormat}
          />
          <Button
            type="button"
            size="lg"
            onClick={handleSubmit}
            className="w-full pointer-coarse:min-h-11"
          >
            {PDF_TO_JPG_TOOL.actionLabel}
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
          <PdfToJpgOptionsForm
            dpi={jpgOptions.dpi}
            onDpiChange={jpgOptions.setDpi}
            format={jpgOptions.format}
            onFormatChange={jpgOptions.setFormat}
          />
        </div>
      ) : null}
    </ToolPageShell>
  );
}
