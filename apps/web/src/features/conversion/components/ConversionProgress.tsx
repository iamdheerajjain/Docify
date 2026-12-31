import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';
import { CONVERSION_MESSAGES } from '../constants/messages';

export interface ConversionProgressProps {
  readonly status: 'uploading' | 'converting';
  readonly percent?: number;
  readonly onCancel: () => void;
}

export function ConversionProgress({ status, percent = 0, onCancel }: ConversionProgressProps) {
  return (
    <div className="border-border space-y-4 rounded-lg border p-6">
      {status === 'uploading' ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Uploading</span>
            <span className="text-muted-foreground tabular-nums">{percent}%</span>
          </div>
          <Progress value={percent} aria-label="Upload progress" />
        </div>
      ) : (
        <div className="flex items-center gap-3 text-sm font-medium">
          <Spinner className="size-4" aria-hidden="true" />
          <span>{CONVERSION_MESSAGES.converting}</span>
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={onCancel}
        className="w-full pointer-coarse:min-h-11"
      >
        {CONVERSION_MESSAGES.cancel}
      </Button>
    </div>
  );
}
