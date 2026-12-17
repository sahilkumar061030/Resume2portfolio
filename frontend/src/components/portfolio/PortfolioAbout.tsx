interface PortfolioAboutProps {
  about: string;
}

export function PortfolioAbout({ about }: PortfolioAboutProps) {
  const paragraphs = about
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (paragraphs.length === 0) return null;

  return (
    <section id="about" className="border-t border-[#181C28] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B82F6]">
              01 / About
            </span>
            <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
              About Me
            </h2>
          </div>

          <div className="space-y-4 lg:col-span-8">
            {paragraphs.map((para, idx) => (
              <p
                key={idx}
                className="text-base leading-relaxed text-[#CBD5E1]"
              >
                {para}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
