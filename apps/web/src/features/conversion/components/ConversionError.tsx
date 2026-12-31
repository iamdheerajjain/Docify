import { AlertCircle } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { ApiError } from '@/lib/http';
import { CONVERSION_MESSAGES } from '../constants/messages';

export interface ConversionErrorProps {
  readonly error: ApiError;
  readonly onRetry: () => void;
}

export function ConversionError({ error, onRetry }: ConversionErrorProps) {
  const showQuotaFallback = error.code === 'QUOTA_EXCEEDED';
  const showRateHint = error.code === 'RATE_LIMITED' || error.code === 'SERVER_BUSY';

  return (
    <Alert className="border-foreground/40">
      <AlertCircle className="size-4" aria-hidden="true" />
      <AlertTitle>
        {showQuotaFallback
          ? 'Monthly cloud quota reached'
          : showRateHint
            ? 'Temporarily busy'
            : 'Conversion failed'}
      </AlertTitle>
      <AlertDescription className="space-y-3">
        <p>{error.message}</p>
        {showQuotaFallback ? (
          <p className="text-muted-foreground text-xs">
            Tip: Switch to a local or browser-based tool to keep converting without Adobe quota.
          </p>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onRetry}
          className="pointer-coarse:min-h-11"
        >
          {CONVERSION_MESSAGES.tryAgain}
        </Button>
      </AlertDescription>
    </Alert>
  );
}
