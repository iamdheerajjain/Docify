import type { ToolSlug } from '@repo/shared';
import {
  FileArchive,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Files,
  Image,
  Presentation,
  Scissors,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

export const TOOL_ICONS: Readonly<Record<ToolSlug, LucideIcon>> = {
  'jpg-to-pdf': Image,
  'word-to-pdf': FileText,
  'powerpoint-to-pdf': Presentation,
  'excel-to-pdf': FileSpreadsheet,
  'html-to-pdf': FileCode2,
  'pdf-to-jpg': FileImage,
  'pdf-to-word': FileText,
  'pdf-to-powerpoint': Presentation,
  'pdf-to-excel': FileSpreadsheet,
  'pdf-to-pdfa': ShieldCheck,
  'merge-pdf': Files,
  'split-pdf': Scissors,
  'compress-pdf': FileArchive,
};
