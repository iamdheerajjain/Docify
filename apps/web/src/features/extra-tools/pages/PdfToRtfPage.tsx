import { ExtraToolView } from '../components/ExtraToolView';

export default function PdfToRtfPage() {
  return (
    <ExtraToolView
      slug="pdf-to-rtf"
      fallbackFileName="document.rtf"
      options={{ ocrLocale: 'en-US' }}
    />
  );
}
