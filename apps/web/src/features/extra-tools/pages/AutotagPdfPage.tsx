import { useState } from 'react';

import { ExtraToolView } from '../components/ExtraToolView';

export default function AutotagPdfPage() {
  const [shiftHeadings, setShiftHeadings] = useState(false);

  return (
    <ExtraToolView slug="autotag-pdf" fallbackFileName="tagged.pdf" options={{ shiftHeadings }}>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={shiftHeadings}
          onChange={(event) => setShiftHeadings(event.target.checked)}
          className="accent-foreground size-4"
        />
        Shift headings to normalize hierarchy
      </label>
    </ExtraToolView>
  );
}
