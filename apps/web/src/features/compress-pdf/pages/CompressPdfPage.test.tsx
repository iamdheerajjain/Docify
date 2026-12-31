import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as http from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';
import CompressPdfPage from './CompressPdfPage';

describe('CompressPdfPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(http, 'fetchJson').mockResolvedValue({ status: 'ok' });
  });

  it('lets the user choose compression level and shows size comparison', async () => {
    const user = userEvent.setup();
    const uploadSpy = vi.spyOn(http, 'uploadFormData').mockResolvedValueOnce({
      blob: new Blob(['small'], { type: 'application/pdf' }),
      contentDisposition: 'attachment; filename="large-compressed.pdf"',
      requestId: 'req-compress',
    });

    renderWithProviders(<CompressPdfPage />, { initialEntries: ['/compress-pdf'] });

    const largeContent = 'x'.repeat(2000);
    const file = new File([largeContent], 'large.pdf', { type: 'application/pdf' });
    await user.upload(screen.getByLabelText('Choose file'), [file]);

    await user.click(screen.getByRole('radio', { name: /High/i }));
    await user.click(screen.getByRole('button', { name: 'Compress PDF' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ready to download' })).toBeInTheDocument();
    });

    const callArgs = uploadSpy.mock.calls[0]?.[0];
    expect(callArgs?.path).toBe('/compress-pdf');
    expect(JSON.parse(String(callArgs?.formData.get('options')))).toEqual({
      level: 'high',
      engine: 'local',
    });
    expect(screen.getByText('Original size')).toBeInTheDocument();
    expect(screen.getByText('Compressed size')).toBeInTheDocument();
  });
});
