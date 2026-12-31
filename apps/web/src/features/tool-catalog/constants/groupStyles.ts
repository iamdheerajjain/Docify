import type { ToolGroup } from '@repo/shared';

const NEUTRAL_TILE =
  'bg-muted text-muted-foreground transition-colors duration-150 group-hover/tool:text-foreground';
const NEUTRAL_TEXT =
  'text-muted-foreground transition-colors duration-150 group-hover/navitem:text-foreground';

export const GROUP_ICON_TILE_STYLES: Readonly<Record<ToolGroup, string>> = {
  'to-pdf': NEUTRAL_TILE,
  'from-pdf': NEUTRAL_TILE,
  organize: NEUTRAL_TILE,
  edit: NEUTRAL_TILE,
  security: NEUTRAL_TILE,
  images: NEUTRAL_TILE,
};

export const GROUP_ICON_TEXT_STYLES: Readonly<Record<ToolGroup, string>> = {
  'to-pdf': NEUTRAL_TEXT,
  'from-pdf': NEUTRAL_TEXT,
  organize: NEUTRAL_TEXT,
  edit: NEUTRAL_TEXT,
  security: NEUTRAL_TEXT,
  images: NEUTRAL_TEXT,
};
