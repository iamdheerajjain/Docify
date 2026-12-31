import { ExtraToolView } from '../components/ExtraToolView';

export default function FlattenPdfPage() {
  return <ExtraToolView slug="flatten-pdf" fallbackFileName="flattened.pdf" batchMode />;
}
