import { ArrowRight, CheckCircle2, FileUp, Layers, ShieldCheck } from 'lucide-react';

export function HeroSection() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="top" className="bg-[#0F172A] text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1E293B] bg-[#1E293B] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-[#93C5FD]">
              <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
              Turn Your Resume Into Your Digital Identity
            </div>

            <h1 className="font-display mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
              Your Resume Deserves More Than a PDF.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#CBD5E1]">
              Transform your professional experience into a beautiful personal
              portfolio. Upload your resume and let Resume2Portfolio build your
              digital identity.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => scrollTo('upload')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
              >
                Generate My Portfolio
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('how-it-works')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#334155] bg-[#1E293B] px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#334155] cursor-pointer"
              >
                How It Works
              </button>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-3 border-t border-[#1E293B] pt-8 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-sm text-[#CBD5E1]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />
                <span>No manual data entry</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-[#CBD5E1]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                <span>Zero external AI keys</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-[#CBD5E1]">
                <Layers className="h-4 w-4 shrink-0 text-[#818CF8]" />
                <span>Structured JSON pipeline</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#334155] bg-[#1E293B] p-5">
              <div className="flex items-center justify-between border-b border-[#334155] pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#EF4444]" />
                  <span className="h-3 w-3 rounded-full bg-[#F59E0B]" />
                  <span className="h-3 w-3 rounded-full bg-[#22C55E]" />
                </div>
                <span className="rounded bg-[#0F172A] px-2.5 py-1 font-mono text-xs text-[#94A3B8]">
                  /portfolio
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-3 rounded-lg border border-[#334155] bg-[#0F172A] p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                    <FileUp className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      PDF Resume Input
                    </p>
                    <p className="text-xs text-[#94A3B8]">
                      PyMuPDF text extraction &amp; rule-based parser
                    </p>
                  </div>
                  <span className="rounded bg-[#16A34A] px-2 py-0.5 text-[11px] font-semibold text-white">
                    READY
                  </span>
                </div>

                <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 text-[#111827]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="h-3 w-20 rounded bg-[#2563EB]" />
                      <p className="font-display mt-3 text-lg font-bold text-[#111827]">
                        Dynamic Candidate Portfolio
                      </p>
                      <p className="text-xs font-medium text-[#64748B]">
                        Populated 100% from your uploaded PDF
                      </p>
                    </div>
                    <span className="rounded-md bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#2563EB]">
                      Live Preview
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                        Skills
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#111827]">
                        Categorized Badges
                      </p>
                    </div>
                    <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                        Experience
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#111827]">
                        Timeline &amp; Highlights
                      </p>
                    </div>
                    <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                        Projects
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#111827]">
                        Stack &amp; Repo Links
                      </p>
                    </div>
                    <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                        Education
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#111827]">
                        Degrees &amp; Grades
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
