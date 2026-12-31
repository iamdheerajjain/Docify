import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as http from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';
import PdfToPdfaPage from './PdfToPdfaPage';

describe('PdfToPdfaPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(http, 'fetchJson').mockResolvedValue({ status: 'ok' });
  });

  it('shows the PDF/A-2b notice without claiming certification and submits conversion', async () => {
    const user = userEvent.setup();
    const uploadSpy = vi.spyOn(http, 'uploadFormData').mockResolvedValueOnce({
      blob: new Blob(['%PDF-1.7'], { type: 'application/pdf' }),
      contentDisposition: 'attachment; filename="contract-pdfa.pdf"',
      requestId: 'req-pdfa',
    });

    renderWithProviders(<PdfToPdfaPage />, { initialEntries: ['/pdf-to-pdfa'] });

    expect(screen.getByText('Creates a PDF/A-2b file for long-term storage.')).toBeInTheDocument();
    expect(screen.queryByText(/certified/i)).not.toBeInTheDocument();

    const file = new File(['%PDF-1.4'], 'contract.pdf', { type: 'application/pdf' });
    await user.upload(screen.getByLabelText('Choose file'), [file]);
    await user.click(screen.getByRole('button', { name: 'Convert to PDF/A' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ready to download' })).toBeInTheDocument();
    });

    expect(uploadSpy.mock.calls[0]?.[0].path).toBe('/from-pdf/pdf-to-pdfa');
  });
});
