import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as http from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';
import PdfToJpgPage from './PdfToJpgPage';

describe('PdfToJpgPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(http, 'fetchJson').mockResolvedValue({ status: 'ok' });
  });

  it('selects resolution and converts a PDF to JPG', async () => {
    const user = userEvent.setup();
    const uploadSpy = vi.spyOn(http, 'uploadFormData').mockResolvedValueOnce({
      blob: new Blob(['jpg'], { type: 'image/jpeg' }),
      contentDisposition: 'attachment; filename="page-1.jpg"',
      requestId: 'req-jpg',
    });

    renderWithProviders(<PdfToJpgPage />, { initialEntries: ['/pdf-to-jpg'] });

    const file = new File(['%PDF-1.4'], 'slides.pdf', { type: 'application/pdf' });
    await user.upload(screen.getByLabelText('Choose file'), [file]);

    await user.click(screen.getByRole('button', { name: '200 DPI (high)' }));
    await user.click(screen.getByRole('button', { name: 'Convert to Images' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ready to download' })).toBeInTheDocument();
    });

    const callArgs = uploadSpy.mock.calls[0]?.[0];
    expect(callArgs?.path).toBe('/from-pdf/pdf-to-jpg');
    expect(JSON.parse(String(callArgs?.formData.get('options')))).toEqual({
      dpi: 200,
      format: 'jpg',
    });
  });
});
