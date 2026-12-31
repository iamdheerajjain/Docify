import { getToolDefinition } from '@repo/shared';

import { OfficeToPdfView } from '../components/OfficeToPdfView';

const WORD_TOOL = getToolDefinition('word-to-pdf');

export default function WordToPdfPage() {
  return <OfficeToPdfView tool={WORD_TOOL} apiPath="/to-pdf/word-to-pdf" />;
}
