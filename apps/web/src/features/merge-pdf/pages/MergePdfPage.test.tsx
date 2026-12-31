import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as http from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';
import MergePdfPage from './MergePdfPage';

describe('MergePdfPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(http, 'fetchJson').mockResolvedValue({ status: 'ok' });
  });

  it('runs the full merge flow: select, reorder, submit, download, reset', async () => {
    const user = userEvent.setup();
    const uploadSpy = vi.spyOn(http, 'uploadFormData').mockResolvedValueOnce({
      blob: new Blob(['%PDF-1.4'], { type: 'application/pdf' }),
      contentDisposition: 'attachment; filename="merged.pdf"',
      requestId: 'req-1',
    });

    renderWithProviders(<MergePdfPage />, { initialEntries: ['/merge-pdf'] });

    const first = new File(['%PDF-1.4'], 'first.pdf', { type: 'application/pdf' });
    const second = new File(['%PDF-1.4'], 'second.pdf', { type: 'application/pdf' });

    await user.upload(screen.getByLabelText('Choose files'), [first]);
    expect(screen.getByRole('button', { name: 'Merge PDFs' })).toBeDisabled();

    await user.upload(screen.getByLabelText('Choose files'), [second]);
    expect(screen.getByRole('button', { name: 'Merge PDFs' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Move second.pdf up' }));
    await user.click(screen.getByRole('button', { name: 'Merge PDFs' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ready to download' })).toBeInTheDocument();
    });

    expect(uploadSpy).toHaveBeenCalledTimes(1);
    const callArgs = uploadSpy.mock.calls[0]?.[0];
    const uploadedFiles = callArgs?.formData.getAll('files') as File[];
    expect(uploadedFiles.map((file) => file.name)).toEqual(['second.pdf', 'first.pdf']);
    expect(screen.getByRole('link', { name: 'Download' })).toHaveAttribute(
      'download',
      'merged.pdf',
    );

    await user.click(screen.getByRole('button', { name: 'Convert another file' }));
    expect(screen.getByRole('button', { name: 'Choose files' })).toBeInTheDocument();
  });

  it('keeps selected files when conversion fails so user can retry', async () => {
    const user = userEvent.setup();
    vi.spyOn(http, 'uploadFormData').mockRejectedValueOnce(
      new http.ApiError('CONVERSION_FAILED', 502, 'The conversion failed. Try again.'),
    );

    renderWithProviders(<MergePdfPage />, { initialEntries: ['/merge-pdf'] });

    const input = screen.getByLabelText('Choose files');
    await user.upload(input, [
      new File(['%PDF-1.4'], 'a.pdf', { type: 'application/pdf' }),
      new File(['%PDF-1.4'], 'b.pdf', { type: 'application/pdf' }),
    ]);

    await user.click(screen.getByRole('button', { name: 'Merge PDFs' }));

    await waitFor(() => {
      expect(screen.getByText('The conversion failed. Try again.')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Selected PDF files in merge order' })).toBeVisible();
  });
});
