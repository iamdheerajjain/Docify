import { getToolDefinition } from '@repo/shared';

import { OfficeToPdfView } from '../components/OfficeToPdfView';

const POWERPOINT_TOOL = getToolDefinition('powerpoint-to-pdf');

export default function PowerpointToPdfPage() {
  return <OfficeToPdfView tool={POWERPOINT_TOOL} apiPath="/to-pdf/powerpoint-to-pdf" />;
}
