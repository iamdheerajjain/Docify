import { formatSavings } from '../utils/formatSavings';

export interface SizeComparisonProps {
  readonly originalBytes: number;
  readonly compressedBytes: number;
}

export function SizeComparison({ originalBytes, compressedBytes }: SizeComparisonProps) {
  const summary = formatSavings(originalBytes, compressedBytes);

  return (
    <div className="border-border bg-muted/40 space-y-1.5 rounded-2xl border px-4 py-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-muted-foreground">Original size</span>
        <span className="text-foreground font-medium">{summary.originalLabel}</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-muted-foreground">Compressed size</span>
        <span className="text-foreground font-medium">{summary.compressedLabel}</span>
      </div>
      <p className="text-muted-foreground pt-1">{summary.message}</p>
    </div>
  );
}
