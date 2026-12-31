export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }
  const units = ['B', 'KB', 'MB', 'GB'] as const;
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const unit = units[exponent] ?? 'B';
  const value = bytes / 1024 ** exponent;
  if (exponent === 0) {
    return `${Math.round(value)} ${unit}`;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${unit}`;
}
