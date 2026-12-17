import { Trophy } from 'lucide-react';
import type { Achievement } from '../../types/profile';

interface AchievementsSectionProps {
  achievements: Achievement[];
}

export function AchievementsSection({
  achievements,
}: AchievementsSectionProps) {
  if (achievements.length === 0) return null;

  return (
    <section
      id="achievements"
      className="bg-white py-14 border-b border-[#E2E8F0]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#4F46E5]">
            <Trophy className="h-5 w-5" />
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#111827]">
            Achievements
          </h2>
        </div>

        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {achievements.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
            >
              <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#4F46E5] text-xs font-bold text-white">
                {idx + 1}
              </span>
              <div>
                <p className="text-sm font-semibold text-[#111827]">
                  {item.title}
                </p>
                {item.description && (
                  <p className="mt-1 text-xs text-[#64748B]">
                    {item.description}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
