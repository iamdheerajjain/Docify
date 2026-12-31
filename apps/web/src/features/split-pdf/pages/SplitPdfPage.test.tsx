import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as http from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';
import SplitPdfPage from './SplitPdfPage';

describe('SplitPdfPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(http, 'fetchJson').mockResolvedValue({ status: 'ok' });
  });

  it('validates ranges and submits selected pages mode', async () => {
    const user = userEvent.setup();
    const uploadSpy = vi.spyOn(http, 'uploadFormData').mockResolvedValueOnce({
      blob: new Blob(['%PDF-1.4'], { type: 'application/pdf' }),
      contentDisposition: 'attachment; filename="split.pdf"',
      requestId: 'req-split',
    });

    renderWithProviders(<SplitPdfPage />, { initialEntries: ['/split-pdf'] });

    const file = new File(['%PDF-1.4'], 'report.pdf', { type: 'application/pdf' });
    await user.upload(screen.getByLabelText('Choose file'), [file]);

    await user.type(screen.getByLabelText('Pages to extract'), '1-2, 4');
    expect(screen.getByText('Extracts 3 pages into a single PDF.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Split PDF' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ready to download' })).toBeInTheDocument();
    });

    expect(uploadSpy).toHaveBeenCalledTimes(1);
    const optionsRaw = uploadSpy.mock.calls[0]?.[0].formData.get('options');
    expect(JSON.parse(String(optionsRaw))).toEqual({ mode: 'ranges', ranges: '1-2, 4' });
  });

  it('supports switching to every page mode', async () => {
    const user = userEvent.setup();
    const uploadSpy = vi.spyOn(http, 'uploadFormData').mockResolvedValueOnce({
      blob: new Blob(['PK'], { type: 'application/zip' }),
      contentDisposition: 'attachment; filename="split-pages.zip"',
      requestId: 'req-split-all',
    });

    renderWithProviders(<SplitPdfPage />, { initialEntries: ['/split-pdf'] });

    const file = new File(['%PDF-1.4'], 'report.pdf', { type: 'application/pdf' });
    await user.upload(screen.getByLabelText('Choose file'), [file]);

    await user.click(screen.getByRole('button', { name: 'Every page' }));
    await user.click(screen.getByRole('button', { name: 'Split PDF' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ready to download' })).toBeInTheDocument();
    });

    const optionsRaw = uploadSpy.mock.calls[0]?.[0].formData.get('options');
    expect(JSON.parse(String(optionsRaw))).toEqual({ mode: 'all' });
  });
});
