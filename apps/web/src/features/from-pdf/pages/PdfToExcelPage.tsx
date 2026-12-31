import { getToolDefinition } from '@repo/shared';

import { PdfExportView } from '../components/PdfExportView';

const TOOL = getToolDefinition('pdf-to-excel');

export default function PdfToExcelPage() {
  return <PdfExportView tool={TOOL} apiPath="/from-pdf/pdf-to-excel" outputExtension="xlsx" />;
}
