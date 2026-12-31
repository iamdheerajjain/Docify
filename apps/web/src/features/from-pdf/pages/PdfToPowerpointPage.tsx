import { getToolDefinition } from '@repo/shared';

import { PdfExportView } from '../components/PdfExportView';

const TOOL = getToolDefinition('pdf-to-powerpoint');

export default function PdfToPowerpointPage() {
  return <PdfExportView tool={TOOL} apiPath="/from-pdf/pdf-to-powerpoint" outputExtension="pptx" />;
}
