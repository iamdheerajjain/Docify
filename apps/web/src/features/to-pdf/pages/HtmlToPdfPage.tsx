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
import { HtmlToPdfOptionsForm } from '../components/HtmlToPdfOptions';
import { useHtmlToPdfOptions } from '../hooks/useHtmlToPdfOptions';

const HTML_TOOL = getToolDefinition('html-to-pdf');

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

function getFallbackPdfName(originalName: string): string {
  const dotIndex = originalName.lastIndexOf('.');
  const base = dotIndex > 0 ? originalName.slice(0, dotIndex) : originalName;
  return `${base}.pdf`;
}

export default function HtmlToPdfPage() {
  const selection = useFileSelection(HTML_TOOL);
  const htmlOptions = useHtmlToPdfOptions();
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
      path: '/to-pdf/html-to-pdf',
      files: [fileItem.file],
      options: htmlOptions.buildOptions(),
      fallbackFileName: getFallbackPdfName(fileItem.file.name),
    });
  };

  const handleReset = (): void => {
    job.reset();
    selection.clearFiles();
  };

  return (
    <ToolPageShell tool={HTML_TOOL} statusMessage={statusMessage}>
      {selection.validationError ? (
        <Alert className="border-foreground/40">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{selection.validationError}</AlertDescription>
        </Alert>
      ) : null}

      {job.state.status === 'idle' ? (
        <div className="space-y-4">
          <FileDropzone tool={HTML_TOOL} onFilesSelected={selection.addFiles} />
          <p className="text-muted-foreground text-sm">
            For multi-file sites, upload a ZIP archive with index.html at the top level and any CSS
            or image assets inside.
          </p>
        </div>
      ) : null}

      {job.state.status === 'selected' ? (
        <div className="space-y-4">
          <SelectedFileList items={selection.items} onRemove={selection.removeFile} />
          <HtmlToPdfOptionsForm
            pageSize={htmlOptions.pageSize}
            onPageSizeChange={htmlOptions.setPageSize}
          />
          <Button
            type="button"
            size="lg"
            onClick={handleSubmit}
            className="w-full pointer-coarse:min-h-11"
          >
            {HTML_TOOL.actionLabel}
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
          <HtmlToPdfOptionsForm
            pageSize={htmlOptions.pageSize}
            onPageSizeChange={htmlOptions.setPageSize}
          />
        </div>
      ) : null}
    </ToolPageShell>
  );
}
