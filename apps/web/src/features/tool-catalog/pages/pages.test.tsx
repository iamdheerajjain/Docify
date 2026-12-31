import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import HomePage from './HomePage';
import NotFoundPage from './NotFoundPage';
import PrivacyPage from './PrivacyPage';

function renderInRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

describe('tool-catalog pages', () => {
  it('renders HomePage with all six tool groups and key tools', () => {
    renderInRouter(<HomePage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Convert and edit documents.',
    );
    expect(screen.getByRole('heading', { name: 'Convert to PDF' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Convert from PDF' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Organize & Pages' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Edit & Optimize' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Security & Privacy' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Images & Utilities' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Merge PDF/i })).toHaveAttribute('href', '/merge-pdf');
    expect(screen.getByRole('link', { name: /JPG to PDF/i })).toHaveAttribute(
      'href',
      '/jpg-to-pdf',
    );
    expect(screen.getByRole('link', { name: /Compress PDF/i })).toHaveAttribute(
      'href',
      '/compress-pdf',
    );
  });

  it('renders PrivacyPage listing server and Adobe tools', () => {
    renderInRouter(<PrivacyPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Processed on our server' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Processed by Adobe PDF Services' }),
    ).toBeInTheDocument();
  });

  it('renders NotFoundPage with link back to home', () => {
    renderInRouter(<NotFoundPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to all tools' })).toHaveAttribute('href', '/');
  });
});
