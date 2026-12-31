import type { ToolGroup } from '@repo/shared';

export const TOOL_GROUP_ORDER: readonly ToolGroup[] = [
  'to-pdf',
  'from-pdf',
  'organize',
  'edit',
  'security',
  'images',
];

export const TOOL_GROUP_LABELS: Readonly<Record<ToolGroup, string>> = {
  'to-pdf': 'Convert to PDF',
  'from-pdf': 'Convert from PDF',
  organize: 'Organize & Pages',
  edit: 'Edit & Optimize',
  security: 'Security & Privacy',
  images: 'Images & Utilities',
};

export const TOOL_GROUP_SHORT_LABELS: Readonly<Record<ToolGroup, string>> = {
  'to-pdf': 'Convert to PDF',
  'from-pdf': 'Convert from PDF',
  organize: 'Organize Pages',
  edit: 'Edit & Optimize',
  security: 'PDF Security',
  images: 'Images & Utilities',
};
