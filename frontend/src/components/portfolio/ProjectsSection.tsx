import { ExternalLink, Layers } from 'lucide-react';
import type { Project } from '../../types/profile';
import { PortfolioLink, normalizePortfolioHref } from './PortfolioLink';
import { SocialIcon } from './SocialIcon';
import { TiltCard } from './TiltCard';

interface ProjectsSectionProps {
  projects: Project[];
}

function splitTitleAndSubtitle(rawTitle: string): {
  name: string;
  subtitle: string | null;
} {
  const parts = rawTitle.split(/\s+[—–-]\s+/);
  if (parts.length >= 2 && parts[0].trim() && parts[1].trim()) {
    return {
      name: parts[0].trim(),
      subtitle: parts.slice(1).join(' — ').trim(),
    };
  }
  return { name: rawTitle.trim(), subtitle: null };
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  if (projects.length === 0) return null;

  // Deduplicate projects by normalized title so each appears exactly once
  const uniqueProjects: Project[] = [];
  const seenTitles = new Set<string>();
  for (const proj of projects) {
    const key = proj.title.trim().toLowerCase();
    if (!key || seenTitles.has(key)) continue;
    seenTitles.add(key);
    uniqueProjects.push(proj);
  }

  return (
    <section id="projects" className="border-t border-[#181C28] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
              Featured Work
            </span>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-4xl">
              Featured Projects
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#94A3B8]">
              Production systems and applications extracted directly from the resume.
            </p>
          </div>
          <span className="self-start font-mono text-xs font-semibold text-[#64748B] sm:self-auto">
            {String(uniqueProjects.length).padStart(2, '0')} PROJECTS
          </span>
        </div>

        <div className="mt-12 space-y-8">
          {uniqueProjects.map((project, idx) => {
            const { name, subtitle } = splitTitleAndSubtitle(project.title);
            const githubUrl = normalizePortfolioHref(project.github_url);
            const rawLive = normalizePortfolioHref(project.live_url);
            const liveUrl =
              rawLive &&
              (!githubUrl ||
                rawLive.toLowerCase().replace(/\/+$/, '') !==
                  githubUrl.toLowerCase().replace(/\/+$/, ''))
                ? rawLive
                : null;

            // Deduplicate tech tags per project
            const uniqueTechs: string[] = [];
            const seenTechs = new Set<string>();
            for (const t of project.technologies) {
              const k = t.trim().toLowerCase();
              if (k && !seenTechs.has(k)) {
                seenTechs.add(k);
                uniqueTechs.push(t.trim());
              }
            }

            const highlights = project.highlights
              .filter((h) => h && h.trim() !== (project.description || '').trim())
              .slice(0, 4);

            const isEven = idx % 2 === 1;

            return (
              <TiltCard
                key={`${name}-${idx}`}
                className="rounded-2xl border border-[#22283A] bg-[#12151E] shadow-xl"
              >
                <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-stretch">
                  {/* Abstract Typographic Project Identity Panel (no fake screenshots) */}
                  <div
                    className={`flex flex-col justify-between rounded-xl border border-[#1E2436] bg-gradient-to-br from-[#161B29] to-[#0E1118] p-6 lg:col-span-4 ${
                      isEven ? 'lg:order-2' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold tracking-widest text-[#3B82F6]">
                        PROJECT {String(idx + 1).padStart(2, '0')}
                      </span>
                      <Layers className="h-4 w-4 text-[#64748B]" />
                    </div>

                    <div className="my-8">
                      <p className="font-display text-2xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-3xl">
                        {name}
                      </p>
                      {subtitle && (
                        <p className="mt-1.5 text-sm font-medium text-[#A78BFA]">
                          {subtitle}
                        </p>
                      )}
                    </div>

                    {(githubUrl || liveUrl) && (
                      <div className="flex flex-wrap items-center gap-2.5 pt-2">
                        {githubUrl && (
                          <PortfolioLink
                            href={githubUrl}
                            ariaLabel={`${name} GitHub Repository`}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#2A3248] bg-[#0B0D12] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
                          >
                            <SocialIcon platform="github" className="h-3.5 w-3.5" />
                            <span>GitHub Repository</span>
                          </PortfolioLink>
                        )}
                        {liveUrl && (
                          <PortfolioLink
                            href={liveUrl}
                            ariaLabel={`${name} Live Demo`}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Live Demo</span>
                          </PortfolioLink>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Project Details, Key Highlights, and Tech Stack */}
                  <div
                    className={`flex flex-col justify-between lg:col-span-8 ${
                      isEven ? 'lg:order-1' : ''
                    }`}
                  >
                    <div className="space-y-5">
                      {project.description && (
                        <p className="text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                          {project.description.length > 260
                            ? `${project.description.slice(0, 260).trim()}...`
                            : project.description}
                        </p>
                      )}

                      {highlights.length > 0 && (
                        <div>
                          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#64748B]">
                            Key Highlights
                          </p>
                          <ul className="mt-3 space-y-2.5">
                            {highlights.map((hl, hIdx) => (
                              <li
                                key={hIdx}
                                className="flex items-start gap-3 text-sm leading-relaxed text-[#CBD5E1]"
                              >
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6]" />
                                <span>{hl}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {uniqueTechs.length > 0 && (
                      <div className="mt-6 border-t border-[#1E2436] pt-4">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#64748B]">
                          Tech Stack
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {uniqueTechs.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md bg-[#181D2B] px-2.5 py-1 text-xs font-medium text-[#93C5FD]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
