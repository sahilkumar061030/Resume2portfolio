import {
  Cpu,
  Database,
  Layout,
  Smartphone,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

const FEATURES = [
  {
    title: 'Automatic Resume Parsing',
    description:
      'Multi-page PyMuPDF extraction paired with custom section detection and regex patterns for accurate field parsing.',
    icon: Cpu,
  },
  {
    title: 'Structured Profile Generation',
    description:
      'Every extracted field is validated against strict Pydantic v2 schemas before reaching the frontend.',
    icon: Database,
  },
  {
    title: 'Professional Portfolio',
    description:
      'Clean, solid-color SaaS typography and layout that presents your work like a custom-built developer site.',
    icon: Layout,
  },
  {
    title: 'Responsive Design',
    description:
      'Engineered to look sharp across 1440px desktops, 1024px laptops, 768px tablets, and 375px mobile screens.',
    icon: Smartphone,
  },
  {
    title: 'No Manual Data Entry',
    description:
      'Upload your existing PDF and go straight to a complete portfolio—missing sections are omitted automatically.',
    icon: Sparkles,
  },
  {
    title: 'Privacy-Conscious Processing',
    description:
      'Uploaded resumes are processed strictly in memory and discarded immediately after generating your profile.',
    icon: ShieldCheck,
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="bg-[#EFF6FF] py-16 sm:py-20 border-b border-[#BFDBFE]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#2563EB] border border-[#BFDBFE]">
            Features
          </span>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
            Built like a real SaaS product, end to end.
          </h2>
          <p className="mt-3 text-base text-[#475569]">
            Every layer—from PDF signature checks to dynamic section rendering—is
            engineered for reliability and clarity.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-xl border border-[#BFDBFE] bg-white p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-5 text-lg font-bold text-[#111827]">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
