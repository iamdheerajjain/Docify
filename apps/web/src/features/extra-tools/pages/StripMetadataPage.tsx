import { ExtraToolView } from '../components/ExtraToolView';

export default function StripMetadataPage() {
  return <ExtraToolView slug="strip-metadata" fallbackFileName="clean.pdf" batchMode />;
}
