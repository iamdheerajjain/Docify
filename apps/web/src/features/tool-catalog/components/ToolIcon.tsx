import type { ToolSlug } from '@repo/shared';

import { TOOL_ICONS } from '../constants/toolIcons';

export interface ToolIconProps {
  readonly slug: ToolSlug;
  readonly className?: string;
}

export function ToolIcon({ slug, className }: ToolIconProps) {
  const Icon = TOOL_ICONS[slug];
  return (
    <Icon
      strokeWidth={1.5}
      className={className ?? 'text-muted-foreground size-5 shrink-0'}
      aria-hidden="true"
    />
  );
}
