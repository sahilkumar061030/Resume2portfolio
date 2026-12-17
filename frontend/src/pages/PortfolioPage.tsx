import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FileUp, ArrowLeft } from 'lucide-react';

import { usePortfolio } from '../context/PortfolioContext';
import { PortfolioNavbar } from '../components/portfolio/PortfolioNavbar';
import { PortfolioHero } from '../components/portfolio/PortfolioHero';
import { PortfolioAbout } from '../components/portfolio/PortfolioAbout';
import { ProjectsSection } from '../components/portfolio/ProjectsSection';
import { SkillsSection } from '../components/portfolio/SkillsSection';
import { ExperienceEducationSection } from '../components/portfolio/ExperienceEducationSection';
import { ContactSection } from '../components/portfolio/ContactSection';
import { RevealSection } from '../components/portfolio/RevealSection';

export function PortfolioPage() {
  const { profile, clearPortfolio } = usePortfolio();

  const availableSections = useMemo(() => {
    if (!profile) return [];
    const list: { id: string; label: string }[] = [];
    if (profile.personal_info.about) list.push({ id: 'about', label: 'About' });
    if (profile.projects.length > 0) {
      list.push({ id: 'projects', label: 'Projects' });
    }
    if (profile.skills.length > 0) list.push({ id: 'skills', label: 'Skills' });
    if (profile.experience.length > 0 || profile.education.length > 0) {
      list.push({ id: 'experience-education', label: 'Background' });
    }
    if (
      profile.personal_info.email ||
      profile.personal_info.phone ||
      profile.social_links.length > 0
    ) {
      list.push({ id: 'contact', label: 'Contact' });
    }
    return list;
  }, [profile]);

  if (!profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0D12] px-4 text-center text-[#F8FAFC]">
        <div className="max-w-md rounded-2xl border border-[#22283A] bg-[#12151E] p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#182034] text-[#3B82F6]">
            <FileUp className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-5 text-2xl font-bold text-[#F8FAFC]">
            No Portfolio Generated Yet
          </h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            Upload your PDF resume on the home page to automatically generate
            your structured developer portfolio.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB]"
          >
            <ArrowLeft className="h-4 w-4" />
            Go to Resume Upload
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#0B0D12] text-[#F8FAFC]">
      {/* Lightweight ambient gradient orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="animate-float-slow absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-[#3B82F6]/10 blur-3xl" />
        <div className="animate-float-slow absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-[#8B5CF6]/10 blur-3xl" />
      </div>

      <PortfolioNavbar
        candidateName={profile.personal_info.name}
        availableSections={availableSections}
        onReset={clearPortfolio}
      />

      <main className="relative z-10 flex-1">
        {/* 1. Hero Section */}
        <PortfolioHero
          personalInfo={profile.personal_info}
          socialLinks={profile.social_links}
          hasProjects={profile.projects.length > 0}
        />

        {/* 2. About Me */}
        {profile.personal_info.about && (
          <RevealSection>
            <PortfolioAbout about={profile.personal_info.about} />
          </RevealSection>
        )}

        {/* 3. Featured Projects */}
        <RevealSection>
          <ProjectsSection projects={profile.projects} />
        </RevealSection>

        {/* 4. Technical Skills */}
        <RevealSection>
          <SkillsSection skills={profile.skills} />
        </RevealSection>

        {/* 5. Experience and Education */}
        <RevealSection>
          <ExperienceEducationSection
            experience={profile.experience}
            education={profile.education}
          />
        </RevealSection>

        {/* 6. Contact */}
        <RevealSection>
          <ContactSection
            personalInfo={profile.personal_info}
            socialLinks={profile.social_links}
          />
        </RevealSection>
      </main>

      <footer className="relative z-10 border-t border-[#181C28] bg-[#0B0D12] py-6 text-center text-xs text-[#64748B]">
        Generated with Resume2Portfolio &bull; Deterministic PDF Extraction
      </footer>
    </div>
  );
}
