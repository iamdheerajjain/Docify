import { getToolDefinition } from '@repo/shared';

import { OfficeToPdfView } from '../components/OfficeToPdfView';

const EXCEL_TOOL = getToolDefinition('excel-to-pdf');

export default function ExcelToPdfPage() {
  return <OfficeToPdfView tool={EXCEL_TOOL} apiPath="/to-pdf/excel-to-pdf" />;
}
