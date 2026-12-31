import type { ToolDefinition } from '@repo/shared';
import { Upload } from 'lucide-react';
import { useId, useRef, useState, type DragEvent } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CONVERSION_MESSAGES } from '../constants/messages';
import { buildAcceptAttribute, formatAcceptedTypesLabel } from '../utils/validateFiles';

export interface FileDropzoneProps {
  readonly tool: ToolDefinition;
  readonly onFilesSelected: (files: readonly File[]) => void;
  readonly disabled?: boolean;
  readonly compact?: boolean;
}

export function FileDropzone({
  tool,
  onFilesSelected,
  disabled = false,
  compact = false,
}: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const allowMultiple = tool.maxFiles > 1;
  const chooseLabel = allowMultiple
    ? CONVERSION_MESSAGES.chooseFiles
    : CONVERSION_MESSAGES.chooseFile;
  const dropHint = allowMultiple
    ? CONVERSION_MESSAGES.dropHintMultiple
    : CONVERSION_MESSAGES.dropHint;

  const openPicker = (): void => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (): void => {
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) {
      return;
    }
    const droppedFiles = Array.from(event.dataTransfer.files);
    if (droppedFiles.length > 0) {
      onFilesSelected(droppedFiles);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'border-border flex flex-col items-center justify-center rounded-lg border border-dashed text-center transition-colors',
        compact ? 'gap-2 px-4 py-5' : 'gap-3 px-4 py-10 sm:py-12',
        isDragging ? 'border-primary bg-muted' : 'bg-background',
        disabled && 'opacity-60',
      )}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        multiple={allowMultiple}
        accept={buildAcceptAttribute(tool)}
        disabled={disabled}
        aria-label={chooseLabel}
        className="sr-only"
        onChange={(event) => {
          const picked = Array.from(event.target.files ?? []);
          if (picked.length > 0) {
            onFilesSelected(picked);
          }
          event.target.value = '';
        }}
      />
      <Upload className="text-muted-foreground size-5" aria-hidden="true" />
      <Button
        type="button"
        variant={compact ? 'outline' : 'default'}
        disabled={disabled}
        onClick={openPicker}
        className="pointer-coarse:min-h-11"
      >
        {chooseLabel}
      </Button>
      <p className="text-muted-foreground hidden text-sm md:block">{dropHint}</p>
      <p className="text-muted-foreground text-sm">{formatAcceptedTypesLabel(tool)}</p>
    </div>
  );
}
