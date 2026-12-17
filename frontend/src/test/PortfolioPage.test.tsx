import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { PortfolioProvider } from '../context/PortfolioContext';
import { PortfolioPage } from '../pages/PortfolioPage';
import type { ResumeProfile } from '../types/profile';

function renderPortfolioWithProfile(profile: ResumeProfile | null) {
  sessionStorage.clear();
  if (profile) {
    sessionStorage.setItem('r2p_profile', JSON.stringify(profile));
    sessionStorage.setItem('r2p_filename', 'resume.pdf');
  }
  return render(
    <PortfolioProvider>
      <MemoryRouter>
        <PortfolioPage />
      </MemoryRouter>
    </PortfolioProvider>
  );
}

describe('PortfolioPage', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('shows empty state when no portfolio has been generated', () => {
    renderPortfolioWithProfile(null);
    expect(screen.getByText(/No Portfolio Generated Yet/i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Go to Resume Upload/i })
    ).toBeInTheDocument();
  });

  it('renders project-focused portfolio and hides empty sections', () => {
    const partialProfile: ResumeProfile = {
      personal_info: {
        name: 'Priya Nair',
        headline: 'Backend Engineer',
        email: 'priya@example.com',
        phone: null,
        location: 'Pune, India',
        about: 'Backend specialist in Python and FastAPI.',
      },
      social_links: [
        { platform: 'GitHub', url: 'https://github.com/priyanair', label: 'GitHub' },
      ],
      education: [
        {
          institution: 'Pune University',
          degree: 'B.E. Computer Engineering',
          start_date: '2017',
          end_date: '2021',
          grade: '9.1',
        },
      ],
      experience: [],
      skills: [
        { name: 'FastAPI', category: 'Backend' },
        { name: 'FastAPI', category: 'Tools & Platforms' },
      ],
      projects: [
        {
          title: 'TaskFlow — Async Queue Service',
          description: 'Distributed task queue service.',
          technologies: ['FastAPI', 'Redis'],
          github_url: 'https://github.com/priyanair/taskflow',
          live_url: 'https://taskflow.example.com',
          highlights: ['Processed 10k jobs/min', 'Added retry dead-letter queue'],
        },
      ],
      certifications: [],
      achievements: [],
    };

    renderPortfolioWithProfile(partialProfile);

    expect(screen.getByRole('heading', { name: 'Priya Nair' })).toBeInTheDocument();
    expect(screen.getByText('Backend Engineer')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'About Me' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Featured Projects' })).toBeInTheDocument();
    expect(screen.getByText('TaskFlow')).toBeInTheDocument();
    expect(screen.getByText('Async Queue Service')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /TaskFlow GitHub Repository/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /TaskFlow Live Demo/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Technical Skills' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Education' })).toBeInTheDocument();
    expect(screen.getByText(/Let's Build Something Great Together/i)).toBeInTheDocument();

    // Missing Experience must NOT be rendered
    expect(
      screen.queryByRole('heading', { name: 'Experience' })
    ).not.toBeInTheDocument();
  });
});
