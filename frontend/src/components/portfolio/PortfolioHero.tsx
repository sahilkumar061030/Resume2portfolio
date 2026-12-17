import { ArrowDownRight, Mail, MapPin } from 'lucide-react';
import type { PersonalInfo, SocialLink } from '../../types/profile';
import { HeroGeometric3D } from './HeroGeometric3D';
import { PortfolioLink } from './PortfolioLink';
import { SocialIcon } from './SocialIcon';

interface PortfolioHeroProps {
  personalInfo: PersonalInfo;
  socialLinks: SocialLink[];
  hasProjects: boolean;
}

export function PortfolioHero({
  personalInfo,
  socialLinks,
  hasProjects,
}: PortfolioHeroProps) {
  const displayName = personalInfo.name || 'Developer Portfolio';

  // Concise hero intro from extracted summary if available
  const shortIntro = personalInfo.about
    ? personalInfo.about.length > 170
      ? `${personalInfo.about.slice(0, 170).trim()}...`
      : personalInfo.about
    : null;

  const profileLinks = socialLinks.filter(
    (link) =>
      link.platform.toLowerCase().includes('github') ||
      link.platform.toLowerCase().includes('linkedin')
  );

  return (
    <section id="portfolio-top" className="relative py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {personalInfo.location && (
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#23293A] bg-[#12151E] px-3.5 py-1.5 text-xs font-medium text-[#CBD5E1]">
                <MapPin className="h-3.5 w-3.5 text-[#3B82F6]" />
                <span>{personalInfo.location}</span>
              </div>
            )}

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              {displayName}
            </h1>

            {personalInfo.headline && (
              <p className="mt-4 bg-gradient-to-r from-[#60A5FA] to-[#A78BFA] bg-clip-text text-xl font-semibold text-transparent sm:text-2xl">
                {personalInfo.headline}
              </p>
            )}

            {shortIntro && (
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#94A3B8]">
                {shortIntro}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {hasProjects && (
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#6366F1] px-6 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                >
                  View My Work
                  <ArrowDownRight className="h-4 w-4" />
                </a>
              )}

              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-xl border border-[#262D40] bg-[#12151E] px-6 py-3 text-sm font-semibold text-[#F8FAFC] transition-colors hover:border-[#3B82F6] hover:bg-[#171B26]"
              >
                <Mail className="h-4 w-4 text-[#94A3B8]" />
                Contact Me
              </a>
            </div>

            {profileLinks.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#1C2130] pt-6">
                {profileLinks.map((link) => (
                  <PortfolioLink
                    key={link.url}
                    href={link.url}
                    ariaLabel={`${link.platform} profile`}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#23293A] bg-[#12151E] px-3.5 py-2 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-[#3B82F6] hover:text-white"
                  >
                    <SocialIcon platform={link.platform} className="h-4 w-4" />
                    <span>{link.label || link.platform}</span>
                  </PortfolioLink>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <HeroGeometric3D />
          </div>
        </div>
      </div>
    </section>
  );
}
