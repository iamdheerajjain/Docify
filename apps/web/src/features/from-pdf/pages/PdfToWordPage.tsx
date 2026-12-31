import { getToolDefinition } from '@repo/shared';

import { PdfExportView } from '../components/PdfExportView';

const TOOL = getToolDefinition('pdf-to-word');

export default function PdfToWordPage() {
  return <PdfExportView tool={TOOL} apiPath="/from-pdf/pdf-to-word" outputExtension="docx" />;
}
