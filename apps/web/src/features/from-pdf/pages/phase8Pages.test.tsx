import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as http from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';
import PdfToExcelPage from './PdfToExcelPage';
import PdfToPowerpointPage from './PdfToPowerpointPage';
import PdfToWordPage from './PdfToWordPage';

describe('Phase 8 from-pdf export pages', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(http, 'fetchJson').mockResolvedValue({ status: 'ok' });
  });

  it('renders PDF to Word, PowerPoint, and Excel pages', () => {
    const { unmount: u1 } = renderWithProviders(<PdfToWordPage />, {
      initialEntries: ['/pdf-to-word'],
    });
    expect(screen.getByRole('heading', { name: 'PDF to Word' })).toBeInTheDocument();
    u1();

    const { unmount: u2 } = renderWithProviders(<PdfToPowerpointPage />, {
      initialEntries: ['/pdf-to-powerpoint'],
    });
    expect(screen.getByRole('heading', { name: 'PDF to PowerPoint' })).toBeInTheDocument();
    u2();

    renderWithProviders(<PdfToExcelPage />, { initialEntries: ['/pdf-to-excel'] });
    expect(screen.getByRole('heading', { name: 'PDF to Excel' })).toBeInTheDocument();
  });

  it('submits PDF to Word with default OCR locale', async () => {
    const user = userEvent.setup();
    const uploadSpy = vi.spyOn(http, 'uploadFormData').mockResolvedValueOnce({
      blob: new Blob(['docx'], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      }),
      contentDisposition: 'attachment; filename="report.docx"',
      requestId: 'req-word',
    });

    renderWithProviders(<PdfToWordPage />, { initialEntries: ['/pdf-to-word'] });

    const file = new File(['%PDF-1.4'], 'report.pdf', { type: 'application/pdf' });
    await user.upload(screen.getByLabelText('Choose file'), [file]);
    await user.click(screen.getByRole('button', { name: 'Convert to Word' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ready to download' })).toBeInTheDocument();
    });

    const callArgs = uploadSpy.mock.calls[0]?.[0];
    expect(callArgs?.path).toBe('/from-pdf/pdf-to-word');
    expect(JSON.parse(String(callArgs?.formData.get('options')))).toEqual({
      ocrLocale: 'en-US',
    });
  });
});
