import { GraduationCap, Calendar } from 'lucide-react';
import type { Education } from '../../types/profile';

interface EducationSectionProps {
  education: Education[];
}

export function EducationSection({ education }: EducationSectionProps) {
  if (education.length === 0) return null;

  return (
    <section id="education" className="bg-white py-14 border-b border-[#E2E8F0]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#111827]">
            Education
          </h2>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {education.map((edu, idx) => {
            const dateLabel = [edu.start_date, edu.end_date]
              .filter(Boolean)
              .join(' — ');

            return (
              <article
                key={`${edu.institution}-${idx}`}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[#111827]">
                    {edu.institution}
                  </h3>
                  {dateLabel && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#64748B]">
                      <Calendar className="h-3.5 w-3.5" />
                      {dateLabel}
                    </span>
                  )}
                </div>

                {edu.degree && (
                  <p className="mt-2 text-sm font-semibold text-[#2563EB]">
                    {edu.degree}
                  </p>
                )}

                {edu.grade && (
                  <p className="mt-2 inline-block rounded bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#1D4ED8]">
                    Grade / GPA: {edu.grade}
                  </p>
                )}

                {edu.description && (
                  <p className="mt-3 text-sm text-[#64748B]">{edu.description}</p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
