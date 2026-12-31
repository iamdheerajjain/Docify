import type { ToolDefinition } from '@repo/shared';
import { Upload } from 'lucide-react';
import { useId, useRef, useState, type DragEvent } from 'react';

import uploadArrowAnimation from '@/assets/lottie/upload-arrow.json';
import { LottieAnimation } from '@/components/LottieAnimation';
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
  const dropHint = allowMultiple ? 'Drop your files here' : 'Drop your file here';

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
        'group/drop border-border hover:border-foreground/25 flex flex-col items-center justify-center rounded-2xl border border-dashed text-center transition-colors duration-150 [contain:layout_style]',
        compact
          ? 'gap-2 px-4 py-5'
          : 'gap-5 px-5 py-[clamp(2rem,7dvh,3.5rem)] md:flex-row md:justify-between md:px-[clamp(1.75rem,3vw,3rem)] md:py-[clamp(2.5rem,7dvh,4rem)] md:text-left',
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
      {compact ? (
        <>
          <div className="bg-muted rounded-full p-2">
            <LottieAnimation
              animationData={uploadArrowAnimation}
              className="size-6"
              reducedFrame={0}
              fallback={<Upload className="text-muted-foreground size-5" aria-hidden="true" />}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={openPicker}
            className="pointer-coarse:min-h-11"
          >
            {chooseLabel}
          </Button>
          <p className="text-muted-foreground text-sm">{formatAcceptedTypesLabel(tool)}</p>
        </>
      ) : (
        <>
          <div className="flex flex-col items-center gap-3 md:flex-row md:items-center md:gap-4">
            <div className="bg-muted shrink-0 rounded-full p-3 md:p-3.5">
              <LottieAnimation
                animationData={uploadArrowAnimation}
                className="size-7 md:size-8"
                reducedFrame={0}
                fallback={
                  <Upload className="text-muted-foreground size-6 md:size-7" aria-hidden="true" />
                }
              />
            </div>
            <div className="space-y-1">
              <p className="text-foreground hidden text-lg font-medium md:block">{dropHint}</p>
              <p className="text-muted-foreground text-sm">{formatAcceptedTypesLabel(tool)}</p>
            </div>
          </div>
          <Button
            type="button"
            size="lg"
            variant="default"
            disabled={disabled}
            onClick={openPicker}
            className="shrink-0 px-6 pointer-coarse:min-h-11"
          >
            {chooseLabel}
          </Button>
        </>
      )}
    </div>
  );
}
