import type { ToolGroup } from '@repo/shared';

export const TOOL_GROUP_ORDER: readonly ToolGroup[] = ['to-pdf', 'from-pdf', 'organize'];

export const TOOL_GROUP_LABELS: Readonly<Record<ToolGroup, string>> = {
  'to-pdf': 'Convert to PDF',
  'from-pdf': 'Convert from PDF',
  organize: 'Organize PDF',
};

export const TOOL_GROUP_SHORT_LABELS: Readonly<Record<ToolGroup, string>> = {
  'to-pdf': 'To PDF',
  'from-pdf': 'From PDF',
  organize: 'Organize',
};
