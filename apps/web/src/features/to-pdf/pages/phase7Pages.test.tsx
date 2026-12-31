import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as http from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';
import ExcelToPdfPage from './ExcelToPdfPage';
import HtmlToPdfPage from './HtmlToPdfPage';
import PowerpointToPdfPage from './PowerpointToPdfPage';
import WordToPdfPage from './WordToPdfPage';

describe('Phase 7 to-pdf pages', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(http, 'fetchJson').mockResolvedValue({ status: 'ok' });
  });

  it('renders Word, PowerPoint, and Excel to PDF pages', () => {
    const { unmount: u1 } = renderWithProviders(<WordToPdfPage />, {
      initialEntries: ['/word-to-pdf'],
    });
    expect(screen.getByRole('heading', { name: 'Word to PDF' })).toBeInTheDocument();
    expect(screen.getByText(/Adobe PDF Services/i)).toBeInTheDocument();
    u1();

    const { unmount: u2 } = renderWithProviders(<PowerpointToPdfPage />, {
      initialEntries: ['/powerpoint-to-pdf'],
    });
    expect(screen.getByRole('heading', { name: 'PowerPoint to PDF' })).toBeInTheDocument();
    u2();

    renderWithProviders(<ExcelToPdfPage />, { initialEntries: ['/excel-to-pdf'] });
    expect(screen.getByRole('heading', { name: 'Excel to PDF' })).toBeInTheDocument();
  });

  it('submits HTML to PDF with chosen page size', async () => {
    const user = userEvent.setup();
    const uploadSpy = vi.spyOn(http, 'uploadFormData').mockResolvedValueOnce({
      blob: new Blob(['%PDF-1.4'], { type: 'application/pdf' }),
      contentDisposition: 'attachment; filename="invoice.pdf"',
      requestId: 'req-html',
    });

    renderWithProviders(<HtmlToPdfPage />, { initialEntries: ['/html-to-pdf'] });

    expect(screen.getByText(/index\.html at the top level/i)).toBeInTheDocument();

    const file = new File(['<h1>Hello</h1>'], 'invoice.html', { type: 'text/html' });
    await user.upload(screen.getByLabelText('Choose file'), [file]);

    await user.click(screen.getByRole('button', { name: 'Letter' }));
    await user.click(screen.getByRole('button', { name: 'Convert to PDF' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ready to download' })).toBeInTheDocument();
    });

    const callArgs = uploadSpy.mock.calls[0]?.[0];
    expect(callArgs?.path).toBe('/to-pdf/html-to-pdf');
    expect(JSON.parse(String(callArgs?.formData.get('options')))).toEqual({
      pageSize: 'letter',
    });
  });
});
