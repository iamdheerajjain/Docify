import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PdfThumbnailGrid } from '@/features/conversion';
import { ExtraToolView } from '../components/ExtraToolView';

export default function OrganizePagesPage() {
  const [pages, setPages] = useState('1-z');

  return (
    <ExtraToolView
      slug="organize-pages"
      fallbackFileName="organized.pdf"
      options={{ pages: pages.trim() }}
      submitDisabled={pages.trim().length === 0}
      renderChildren={(files) => {
        const firstFile = files[0];
        return (
          <div className="space-y-4">
            {firstFile ? (
              <PdfThumbnailGrid
                file={firstFile}
                mode="organize"
                onSelectionChange={(next) => {
                  if (next) setPages(next);
                }}
              />
            ) : null}
            <Field>
              <FieldLabel htmlFor="organize-pages-input">Page order / selection</FieldLabel>
              <Input
                id="organize-pages-input"
                type="text"
                placeholder="e.g. 3,1,2 or 1-4,6"
                value={pages}
                onChange={(event) => setPages(event.target.value)}
              />
              <FieldDescription>
                Drag thumbnails above to reorder or remove pages, or type ranges directly (use{' '}
                <code>z</code> for the last page).
              </FieldDescription>
            </Field>
          </div>
        );
      }}
    />
  );
}
