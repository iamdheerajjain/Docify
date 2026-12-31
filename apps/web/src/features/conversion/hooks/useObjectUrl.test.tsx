import { render } from '@testing-library/react';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useObjectUrl } from './useObjectUrl';

function Probe({ blob }: { readonly blob: Blob | null }) {
  const url = useObjectUrl(blob);
  return <a href={url ?? undefined}>Download</a>;
}

describe('useObjectUrl', () => {
  it('keeps a live object URL under React StrictMode', async () => {
    let nextId = 0;
    const active = new Set<string>();

    const createSpy = vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
      nextId += 1;
      const created = `blob:test-${nextId}`;
      active.add(created);
      return created;
    });
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation((url) => {
      active.delete(url);
    });

    const blob = new Blob(['pdf'], { type: 'application/pdf' });
    const { findByRole, unmount } = render(
      <StrictMode>
        <Probe blob={blob} />
      </StrictMode>,
    );

    const link = await findByRole('link', { name: 'Download' });
    const href = link.getAttribute('href');
    expect(href).not.toBeNull();
    expect(href ? active.has(href) : false).toBe(true);

    unmount();
    expect(active.size).toBe(0);

    createSpy.mockRestore();
    revokeSpy.mockRestore();
  });
});
