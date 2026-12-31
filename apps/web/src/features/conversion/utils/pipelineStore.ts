import type { ToolSlug } from '@repo/shared';

interface PendingPipelineEntry {
  readonly targetSlug: ToolSlug;
  readonly file: File;
}

let pendingEntry: PendingPipelineEntry | null = null;

export function setPendingPipelineFile(targetSlug: ToolSlug, file: File): void {
  pendingEntry = { targetSlug, file };
}

export function consumePendingPipelineFile(targetSlug: ToolSlug): File | null {
  if (!pendingEntry || pendingEntry.targetSlug !== targetSlug) {
    return null;
  }
  const file = pendingEntry.file;
  pendingEntry = null;
  return file;
}
