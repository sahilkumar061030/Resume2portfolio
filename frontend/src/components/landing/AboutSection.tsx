import { ArrowUpRight } from 'lucide-react';

export function AboutSection() {
  return (
    <section id="about" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="inline-block rounded-full bg-[#EEF2FF] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              About Resume2Portfolio
            </span>
            <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
              Transparent, deterministic parsing without external AI lock-in.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#64748B]">
              Traditional resumes trap your career history inside static PDFs.
              Resume2Portfolio combines FastAPI, PyMuPDF, custom Python regular
              expressions, and React + TypeScript to convert your PDF into a
              clean, structured digital portfolio—completely free of paid LLM
              APIs or fabricated content.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('upload')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111827] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
            >
              Try With Your Resume
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
