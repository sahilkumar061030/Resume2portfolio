import { Briefcase, GraduationCap } from 'lucide-react';
import type { Education, Experience } from '../../types/profile';

interface ExperienceEducationSectionProps {
  experience: Experience[];
  education: Education[];
}

export function ExperienceEducationSection({
  experience,
  education,
}: ExperienceEducationSectionProps) {
  const hasExp = experience.length > 0;
  const hasEdu = education.length > 0;

  if (!hasExp && !hasEdu) return null;

  return (
    <section
      id="experience-education"
      className="border-t border-[#181C28] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          className={`grid gap-12 ${
            hasExp && hasEdu ? 'lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {hasExp && (
            <div>
              <div className="flex items-center gap-2.5">
                <Briefcase className="h-5 w-5 text-[#3B82F6]" />
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC]">
                  Experience
                </h2>
              </div>

              <div className="mt-7 space-y-6 border-l border-[#23293A] pl-6">
                {experience.map((item, idx) => {
                  const duration = [item.start_date, item.end_date]
                    .filter(Boolean)
                    .join(' — ');

                  return (
                    <article key={`${item.company}-${idx}`} className="relative">
                      <span className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#3B82F6]" />
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
                          {item.role || item.company}
                        </h3>
                        {duration && (
                          <span className="font-mono text-xs text-[#64748B]">
                            {duration}
                          </span>
                        )}
                      </div>
                      {item.role && (
                        <p className="mt-0.5 text-sm font-medium text-[#60A5FA]">
                          {item.company}
                        </p>
                      )}
                      {item.highlights.length > 0 && (
                        <ul className="mt-3 space-y-1.5">
                          {item.highlights.slice(0, 3).map((hl, hIdx) => (
                            <li
                              key={hIdx}
                              className="text-sm leading-relaxed text-[#94A3B8]"
                            >
                              &bull; {hl}
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {hasEdu && (
            <div>
              <div className="flex items-center gap-2.5">
                <GraduationCap className="h-5 w-5 text-[#8B5CF6]" />
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC]">
                  Education
                </h2>
              </div>

              <div className="mt-7 space-y-6 border-l border-[#23293A] pl-6">
                {education.map((edu, idx) => {
                  const duration = [edu.start_date, edu.end_date]
                    .filter(Boolean)
                    .join(' — ');

                  return (
                    <article key={`${edu.institution}-${idx}`} className="relative">
                      <span className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" />
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
                          {edu.institution}
                        </h3>
                        {duration && (
                          <span className="font-mono text-xs text-[#64748B]">
                            {duration}
                          </span>
                        )}
                      </div>

                      {edu.degree && (
                        <p className="mt-1 text-sm font-medium text-[#A78BFA]">
                          {edu.degree}
                        </p>
                      )}

                      {edu.grade && (
                        <p className="mt-2 font-mono text-xs text-[#94A3B8]">
                          Grade: {edu.grade}
                        </p>
                      )}

                      {edu.description && (
                        <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                          {edu.description}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
