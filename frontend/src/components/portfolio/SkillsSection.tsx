import { Code2, Cpu, Database, Globe, Server, Wrench } from 'lucide-react';
import type { Skill } from '../../types/profile';

interface SkillsSectionProps {
  skills: Skill[];
}

const ORDERED_CATEGORIES = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'AI / ML',
  'Tools & Platforms',
];

function getCategoryIcon(category: string) {
  switch (category) {
    case 'Programming Languages':
      return Code2;
    case 'Frontend':
      return Globe;
    case 'Backend':
      return Server;
    case 'Databases':
      return Database;
    case 'AI / ML':
      return Cpu;
    default:
      return Wrench;
  }
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  if (skills.length === 0) return null;

  // Deduplicate skills globally across all categories
  const seenGlobal = new Set<string>();
  const grouped: Record<string, Skill[]> = {};

  for (const skill of skills) {
    const key = skill.name.trim().toLowerCase();
    if (!key || seenGlobal.has(key)) continue;
    seenGlobal.add(key);

    const cat = ORDERED_CATEGORIES.includes(skill.category)
      ? skill.category
      : 'Tools & Platforms';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(skill);
  }

  const activeCategories = ORDERED_CATEGORIES.filter(
    (cat) => grouped[cat] && grouped[cat].length > 0
  );

  if (activeCategories.length === 0) return null;

  return (
    <section id="skills" className="border-t border-[#181C28] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B82F6]">
            Capabilities
          </span>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
            Technical Skills
          </h2>
        </div>

        <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {activeCategories.map((category) => {
            const Icon = getCategoryIcon(category);
            return (
              <div key={category} className="border-l border-[#23293A] pl-5">
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-[#3B82F6]" />
                  <h3 className="text-sm font-semibold tracking-wide text-[#E2E8F0]">
                    {category}
                  </h3>
                </div>

                <div className="mt-3.5 flex flex-wrap gap-2">
                  {grouped[category].map((skill) => (
                    <span
                      key={skill.name}
                      className="rounded-lg bg-[#141824] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:bg-[#1E2538] hover:text-white"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
