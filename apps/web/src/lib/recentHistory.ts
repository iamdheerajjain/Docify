import type { ToolSlug } from '@repo/shared';

export interface RecentJobEntry {
  readonly id: string;
  readonly toolSlug: ToolSlug;
  readonly toolTitle: string;
  readonly fileName: string;
  readonly sizeBytes: number;
  readonly timestamp: number;
}

const STORAGE_KEY = 'docify:recent-jobs:v1';
const MAX_ENTRIES = 15;

export function readRecentHistory(): readonly RecentJobEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_ENTRIES) as RecentJobEntry[];
  } catch {
    return [];
  }
}

export function recordRecentJob(entry: Omit<RecentJobEntry, 'id' | 'timestamp'>): void {
  try {
    const current = readRecentHistory();
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const next: RecentJobEntry[] = [
      { ...entry, id, timestamp: Date.now() },
      ...current.filter(
        (item) => !(item.toolSlug === entry.toolSlug && item.fileName === entry.fileName),
      ),
    ].slice(0, MAX_ENTRIES);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

export function clearRecentHistory(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
