import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as http from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';
import JpgToPdfPage from './JpgToPdfPage';

describe('JpgToPdfPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(http, 'fetchJson').mockResolvedValue({ status: 'ok' });
  });

  it('reorders images, sets options, and submits conversion', async () => {
    const user = userEvent.setup();
    const uploadSpy = vi.spyOn(http, 'uploadFormData').mockResolvedValueOnce({
      blob: new Blob(['%PDF-1.4'], { type: 'application/pdf' }),
      contentDisposition: 'attachment; filename="images.pdf"',
      requestId: 'req-img',
    });

    renderWithProviders(<JpgToPdfPage />, { initialEntries: ['/jpg-to-pdf'] });

    const first = new File(['img1'], 'first.png', { type: 'image/png' });
    const second = new File(['img2'], 'second.jpg', { type: 'image/jpeg' });
    await user.upload(screen.getByLabelText('Choose files'), [first, second]);

    await user.click(screen.getByRole('button', { name: 'Move second.jpg up' }));
    await user.click(screen.getByRole('button', { name: 'A4' }));
    await user.click(screen.getByRole('button', { name: 'Portrait' }));
    await user.click(screen.getByRole('button', { name: 'Small' }));
    await user.click(screen.getByRole('button', { name: 'Convert to PDF' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ready to download' })).toBeInTheDocument();
    });

    const callArgs = uploadSpy.mock.calls[0]?.[0];
    const uploadedFiles = callArgs?.formData.getAll('files') as File[];
    expect(uploadedFiles.map((file) => file.name)).toEqual(['second.jpg', 'first.png']);
    expect(JSON.parse(String(callArgs?.formData.get('options')))).toEqual({
      pageSize: 'a4',
      orientation: 'portrait',
      margin: 'small',
    });
  });
});
