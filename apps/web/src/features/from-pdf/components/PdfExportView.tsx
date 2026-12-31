import type { ToolDefinition } from '@repo/shared';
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
import { OcrLanguageSelect } from '../components/OcrLanguageSelect';
import { useExportOptions } from '../hooks/useExportOptions';

export interface PdfExportViewProps {
  readonly tool: ToolDefinition;
  readonly apiPath: string;
  readonly outputExtension: 'docx' | 'pptx' | 'xlsx';
}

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

function getFallbackName(originalName: string, ext: string): string {
  const dotIndex = originalName.lastIndexOf('.');
  const base = dotIndex > 0 ? originalName.slice(0, dotIndex) : originalName;
  return `${base}.${ext}`;
}

export function PdfExportView({ tool, apiPath, outputExtension }: PdfExportViewProps) {
  const selection = useFileSelection(tool);
  const exportOptions = useExportOptions();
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
      path: apiPath,
      files: [fileItem.file],
      options: exportOptions.buildOptions(),
      fallbackFileName: getFallbackName(fileItem.file.name, outputExtension),
    });
  };

  const handleReset = (): void => {
    job.reset();
    selection.clearFiles();
  };

  return (
    <ToolPageShell tool={tool} statusMessage={statusMessage}>
      {selection.validationError ? (
        <Alert className="border-foreground/40">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{selection.validationError}</AlertDescription>
        </Alert>
      ) : null}

      {job.state.status === 'idle' ? (
        <FileDropzone tool={tool} onFilesSelected={selection.addFiles} />
      ) : null}

      {job.state.status === 'selected' ? (
        <div className="space-y-4">
          <SelectedFileList items={selection.items} onRemove={selection.removeFile} />
          <OcrLanguageSelect
            value={exportOptions.ocrLocale}
            onChange={exportOptions.setOcrLocale}
          />
          <Button
            type="button"
            size="lg"
            onClick={handleSubmit}
            className="w-full pointer-coarse:min-h-11"
          >
            {tool.actionLabel}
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
          <OcrLanguageSelect
            value={exportOptions.ocrLocale}
            onChange={exportOptions.setOcrLocale}
          />
        </div>
      ) : null}
    </ToolPageShell>
  );
}
