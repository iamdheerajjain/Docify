import { formatBytes } from '@/features/conversion';

export interface SavingsSummary {
  readonly originalLabel: string;
  readonly compressedLabel: string;
  readonly isSmaller: boolean;
  readonly message: string;
}

export function formatSavings(originalBytes: number, compressedBytes: number): SavingsSummary {
  const originalLabel = formatBytes(originalBytes);
  const compressedLabel = formatBytes(compressedBytes);

  if (originalBytes <= 0 || compressedBytes >= originalBytes) {
    return {
      originalLabel,
      compressedLabel,
      isSmaller: false,
      message: 'The compressed file is not smaller than the original.',
    };
  }

  const savedBytes = originalBytes - compressedBytes;
  const percent = Math.round((savedBytes / originalBytes) * 100);
  return {
    originalLabel,
    compressedLabel,
    isSmaller: true,
    message: `Reduced by ${formatBytes(savedBytes)} (${percent}% smaller).`,
  };
}
