import { FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Footer() {
  const navigate = useNavigate();

  const scrollToSection = (id: string) => {
    navigate('/');
    setTimeout(() => {
      if (id === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  };

  return (
    <footer className="bg-[#0F172A] text-white border-t border-[#1E293B]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <FileText className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                Resume2Portfolio
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#94A3B8]">
              Turn Your Resume Into Your Digital Identity. Deterministic PDF
              extraction and structured portfolio generation with zero external
              AI dependencies.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('top')}
                  className="text-[#CBD5E1] hover:text-white cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('upload')}
                  className="text-[#CBD5E1] hover:text-white cursor-pointer"
                >
                  Upload Resume
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="text-[#CBD5E1] hover:text-white cursor-pointer"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="text-[#CBD5E1] hover:text-white cursor-pointer"
                >
                  Features
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('about')}
                  className="text-[#CBD5E1] hover:text-white cursor-pointer"
                >
                  About
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Architecture
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#CBD5E1]">
              <li>In-Memory PyMuPDF Extraction</li>
              <li>Rule-Based Section &amp; Regex Engine</li>
              <li>Pydantic v2 Schema Validation</li>
              <li>React + TypeScript Dynamic Renderer</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#1E293B] pt-8 text-xs text-[#94A3B8] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Resume2Portfolio. Built for Work2Hire Technical Assessment.</p>
          <p>Privacy-conscious in-memory processing — resumes are never stored.</p>
        </div>
      </div>
    </footer>
  );
}
