import { useState } from 'react';
import { ArrowLeft, Menu, Terminal, X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface PortfolioNavbarProps {
  candidateName: string | null;
  availableSections: { id: string; label: string }[];
  onReset: () => void;
}

export function PortfolioNavbar({
  candidateName,
  availableSections,
  onReset,
}: PortfolioNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#1C2130] bg-[#0B0D12]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#portfolio-top"
          className="flex items-center gap-2.5 min-w-0 text-[#F8FAFC]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] text-white">
            <Terminal className="h-4 w-4" />
          </span>
          <span className="font-display truncate text-base font-bold tracking-tight">
            {candidateName || 'Developer Portfolio'}
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Portfolio sections">
          {availableSections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
            >
              {sec.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            onClick={onReset}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#23293A] bg-[#12151E] px-3.5 py-2 text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-[#3B82F6] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            New Resume
          </Link>

          {availableSections.length > 0 && (
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
              className="inline-flex items-center justify-center rounded-lg border border-[#23293A] bg-[#12151E] p-2 text-[#E2E8F0] md:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#1C2130] bg-[#0B0D12] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {availableSections.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#CBD5E1] hover:bg-[#12151E] hover:text-white"
              >
                {sec.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
