import { Briefcase, Calendar } from 'lucide-react';
import type { Experience } from '../../types/profile';

interface ExperienceSectionProps {
  experience: Experience[];
}

export function ExperienceSection({ experience }: ExperienceSectionProps) {
  if (experience.length === 0) return null;

  return (
    <section id="experience" className="bg-white py-14 border-b border-[#E2E8F0]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
            <Briefcase className="h-5 w-5" />
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#111827]">
            Professional Experience
          </h2>
        </div>

        <div className="mt-6 space-y-5">
          {experience.map((item, idx) => {
            const dateLabel = [item.start_date, item.end_date]
              .filter(Boolean)
              .join(' — ');

            return (
              <article
                key={`${item.company}-${idx}`}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#111827]">
                      {item.role || item.company}
                    </h3>
                    {item.role && (
                      <p className="mt-0.5 text-sm font-semibold text-[#2563EB]">
                        {item.company}
                      </p>
                    )}
                  </div>

                  {dateLabel && (
                    <div className="inline-flex items-center gap-1.5 self-start rounded-md border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-medium text-[#64748B]">
                      <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
                      <span>{dateLabel}</span>
                    </div>
                  )}
                </div>

                {item.highlights.length > 0 && (
                  <ul className="mt-4 space-y-2 border-t border-[#E2E8F0] pt-4">
                    {item.highlights.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#334155]"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
