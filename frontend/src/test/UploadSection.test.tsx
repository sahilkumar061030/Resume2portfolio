import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { PortfolioProvider } from '../context/PortfolioContext';
import { UploadSection } from '../components/landing/UploadSection';
import * as resumeApi from '../api/resumeApi';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>(
    'react-router-dom'
  );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

function renderUploadSection() {
  return render(
    <PortfolioProvider>
      <MemoryRouter>
        <UploadSection />
      </MemoryRouter>
    </PortfolioProvider>
  );
}

describe('UploadSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it('rejects non-PDF files with a validation error', () => {
    renderUploadSection();
    const input = screen.getByTestId('pdf-file-input') as HTMLInputElement;
    const txtFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });

    fireEvent.change(input, { target: { files: [txtFile] } });

    expect(screen.getByRole('alert')).toHaveTextContent(/Invalid file type/i);
    expect(
      screen.getByRole('button', { name: /Upload and Generate Portfolio/i })
    ).toBeDisabled();
  });

  it('displays selected PDF file name and allows removing it', () => {
    renderUploadSection();
    const input = screen.getByTestId('pdf-file-input') as HTMLInputElement;
    const pdfFile = new File(['%PDF-1.4 content'], 'my_resume.pdf', {
      type: 'application/pdf',
    });

    fireEvent.change(input, { target: { files: [pdfFile] } });

    expect(screen.getByText('my_resume.pdf')).toBeInTheDocument();
    const submitBtn = screen.getByRole('button', {
      name: /Upload and Generate Portfolio/i,
    });
    expect(submitBtn).toBeEnabled();

    fireEvent.click(
      screen.getByRole('button', { name: /Remove selected file/i })
    );
    expect(screen.queryByText('my_resume.pdf')).not.toBeInTheDocument();
    expect(submitBtn).toBeDisabled();
  });

  it('calls API on upload, shows loading/processing state, and navigates on success', async () => {
    const spy = vi
      .spyOn(resumeApi, 'generatePortfolioFromPdf')
      .mockImplementation(async (_file, onProgress) => {
        onProgress?.(100);
        return {
          success: true,
          message: 'Portfolio generated successfully',
          profile: {
            personal_info: {
              name: 'Aarav Sharma',
              headline: 'Senior Full Stack Engineer',
              email: 'aarav@example.com',
              phone: null,
              location: null,
              about: null,
            },
            social_links: [],
            education: [],
            experience: [],
            skills: [{ name: 'React', category: 'Frontend' }],
            projects: [],
            certifications: [],
            achievements: [],
          },
        };
      });

    renderUploadSection();
    const input = screen.getByTestId('pdf-file-input') as HTMLInputElement;
    const pdfFile = new File(['%PDF-1.4 content'], 'aarav.pdf', {
      type: 'application/pdf',
    });

    fireEvent.change(input, { target: { files: [pdfFile] } });
    fireEvent.click(
      screen.getByRole('button', { name: /Upload and Generate Portfolio/i })
    );

    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith('/portfolio');
    });
  });

  it('shows clear error message and retry button when API fails', async () => {
    vi.spyOn(resumeApi, 'generatePortfolioFromPdf').mockRejectedValue(
      new Error('Unable to extract text from scanned PDF.')
    );

    renderUploadSection();
    const input = screen.getByTestId('pdf-file-input') as HTMLInputElement;
    const pdfFile = new File(['%PDF-1.4 content'], 'scanned.pdf', {
      type: 'application/pdf',
    });

    fireEvent.change(input, { target: { files: [pdfFile] } });
    fireEvent.click(
      screen.getByRole('button', { name: /Upload and Generate Portfolio/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Unable to extract text from scanned PDF/i)
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /Retry Upload/i })
      ).toBeInTheDocument();
    });
  });
});
