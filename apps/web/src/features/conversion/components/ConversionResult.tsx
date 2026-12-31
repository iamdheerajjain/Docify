import { CheckCircle2, Download } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CONVERSION_MESSAGES } from '../constants/messages';
import { useObjectUrl } from '../hooks/useObjectUrl';
import type { ConversionResultData } from '../types/conversion.types';
import { formatBytes } from '../utils/formatBytes';
import { MiddleTruncatedName } from './MiddleTruncatedName';

export interface ConversionResultProps {
  readonly result: ConversionResultData;
  readonly onReset: () => void;
}

export function ConversionResult({ result, onReset }: ConversionResultProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const downloadUrl = useObjectUrl(result.blob);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="border-border xs:p-6 space-y-5 rounded-lg border p-4">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="text-foreground mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-1">
          <h2 ref={headingRef} tabIndex={-1} className="text-base font-semibold outline-none">
            Ready to download
          </h2>
          <div className="text-foreground text-sm">
            <MiddleTruncatedName fileName={result.fileName} />
          </div>
          <p className="text-muted-foreground text-sm">{formatBytes(result.sizeBytes)}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        {downloadUrl ? (
          <a
            href={downloadUrl}
            download={result.fileName}
            className={cn(
              buttonVariants({ variant: 'default', size: 'lg' }),
              'flex-1 gap-2 pointer-coarse:min-h-11',
            )}
          >
            <Download className="size-4" aria-hidden="true" />
            <span>{CONVERSION_MESSAGES.download}</span>
          </a>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onReset}
          className="flex-1 pointer-coarse:min-h-11"
        >
          {CONVERSION_MESSAGES.convertAnother}
        </Button>
      </div>
    </div>
  );
}
