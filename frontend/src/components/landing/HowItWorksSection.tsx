import { FileUp, FileSearch, FolderKanban, Globe } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Upload Your Resume',
    description:
      'Select or drag-and-drop your PDF resume. Client and server checks validate file type, size, and PDF signature.',
    icon: FileUp,
    accentBg: 'bg-[#EFF6FF]',
    accentText: 'text-[#2563EB]',
  },
  {
    number: '02',
    title: 'Extract Information',
    description:
      'PyMuPDF reads every page in-memory while our text cleaner normalizes whitespace, bullets, and headers.',
    icon: FileSearch,
    accentBg: 'bg-[#EEF2FF]',
    accentText: 'text-[#4F46E5]',
  },
  {
    number: '03',
    title: 'Organize Your Profile',
    description:
      'Section detection and rule-based regex extractors map experience, skills, projects, and education into JSON.',
    icon: FolderKanban,
    accentBg: 'bg-[#EFF6FF]',
    accentText: 'text-[#2563EB]',
  },
  {
    number: '04',
    title: 'Generate Your Portfolio',
    description:
      'Your validated profile is dynamically rendered into a responsive, recruiter-ready personal portfolio.',
    icon: Globe,
    accentBg: 'bg-[#EEF2FF]',
    accentText: 'text-[#4F46E5]',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-white py-16 sm:py-20 border-b border-[#E2E8F0]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-[#EFF6FF] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            How It Works
          </span>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
            Four deterministic steps from PDF to live portfolio.
          </h2>
          <p className="mt-3 text-base text-[#64748B]">
            No external AI APIs, no manual form filling, and no stored files.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="flex flex-col rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 transition-colors hover:border-[#CBD5E1] hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-lg ${step.accentBg} ${step.accentText}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-sm font-bold text-[#94A3B8]">
                    {step.number}
                  </span>
                </div>
                <h3 className="font-display mt-5 text-lg font-bold text-[#111827]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
