import type { ToolGroup } from '@repo/shared';

export const GROUP_ICON_TILE_STYLES: Readonly<Record<ToolGroup, string>> = {
  'to-pdf': 'bg-blue-500/10 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400',
  'from-pdf': 'bg-amber-500/10 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400',
  organize: 'bg-violet-500/10 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400',
  edit: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400',
  security: 'bg-rose-500/10 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400',
  images: 'bg-cyan-500/10 text-cyan-600 dark:bg-cyan-400/15 dark:text-cyan-400',
};

export const GROUP_ICON_TEXT_STYLES: Readonly<Record<ToolGroup, string>> = {
  'to-pdf': 'text-blue-600 dark:text-blue-400',
  'from-pdf': 'text-amber-600 dark:text-amber-400',
  organize: 'text-violet-600 dark:text-violet-400',
  edit: 'text-emerald-600 dark:text-emerald-400',
  security: 'text-rose-600 dark:text-rose-400',
  images: 'text-cyan-600 dark:text-cyan-400',
};
