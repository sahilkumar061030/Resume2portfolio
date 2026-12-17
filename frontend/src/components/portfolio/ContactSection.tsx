import { Mail, Phone } from 'lucide-react';
import type { PersonalInfo, SocialLink } from '../../types/profile';
import { PortfolioLink } from './PortfolioLink';
import { SocialIcon } from './SocialIcon';

interface ContactSectionProps {
  personalInfo: PersonalInfo;
  socialLinks: SocialLink[];
}

export function ContactSection({
  personalInfo,
  socialLinks,
}: ContactSectionProps) {
  // Only include personal profile links (GitHub profile, LinkedIn profile, personal website)
  const profileLinks = socialLinks.filter((link) => {
    const lower = link.platform.toLowerCase();
    return lower === 'github' || lower === 'linkedin' || lower === 'website';
  });

  const hasContactInfo =
    Boolean(personalInfo.email) ||
    Boolean(personalInfo.phone) ||
    profileLinks.length > 0;

  if (!hasContactInfo) return null;

  return (
    <section id="contact" className="border-t border-[#181C28] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#22283A] bg-gradient-to-br from-[#121622] to-[#0E1118] p-8 sm:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B82F6]">
                Get In Touch
              </span>
              <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-4xl">
                Let&apos;s Build Something Great Together.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                Open to discussing engineering roles, collaborations, and impactful software projects.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-6 lg:justify-end">
              {personalInfo.email && (
                <PortfolioLink
                  href={`mailto:${personalInfo.email}`}
                  external={false}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#6366F1] px-5 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <Mail className="h-4 w-4" />
                  <span>{personalInfo.email}</span>
                </PortfolioLink>
              )}

              {personalInfo.phone && (
                <PortfolioLink
                  href={`tel:${personalInfo.phone}`}
                  external={false}
                  className="inline-flex items-center gap-2.5 rounded-xl border border-[#262D40] bg-[#0B0D12] px-5 py-3 text-sm font-semibold text-[#E2E8F0] transition-colors hover:border-[#3B82F6]"
                >
                  <Phone className="h-4 w-4 text-[#60A5FA]" />
                  <span>{personalInfo.phone}</span>
                </PortfolioLink>
              )}

              {profileLinks.map((link) => (
                <PortfolioLink
                  key={link.url}
                  href={link.url}
                  className="inline-flex items-center gap-2.5 rounded-xl border border-[#262D40] bg-[#0B0D12] px-5 py-3 text-sm font-semibold text-[#E2E8F0] transition-colors hover:border-[#8B5CF6] hover:text-white"
                >
                  <SocialIcon platform={link.platform} className="h-4 w-4" />
                  <span>{link.label || link.platform}</span>
                </PortfolioLink>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
