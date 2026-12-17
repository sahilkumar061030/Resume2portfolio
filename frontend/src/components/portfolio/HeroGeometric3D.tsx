import { useState, type MouseEvent } from 'react';
import { Code2, Layers, Terminal } from 'lucide-react';

export function HeroGeometric3D() {
  const [tilt, setTilt] = useState({ rx: -8, ry: 12 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -8 - ny * 14, ry: 12 + nx * 16 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: -8, ry: 12 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
      className="relative mx-auto flex h-72 w-72 items-center justify-center sm:h-88 sm:w-88 select-none"
    >
      {/* Subtle orbital ring */}
      <div className="animate-spin-slow absolute inset-4 rounded-full border border-dashed border-[#2A3248]" />
      <div className="absolute inset-10 rounded-full border border-[#1E2538]" />

      {/* 3D Isometric Stacked Layers */}
      <div
        className="relative h-48 w-48 sm:h-56 sm:w-56 transition-transform duration-300 ease-out"
        style={{
          transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Back Violet Plane */}
        <div
          className="absolute inset-0 rounded-2xl border border-[#8B5CF6]/30 bg-gradient-to-br from-[#1E1B3A] to-[#12151E] shadow-2xl"
          style={{ transform: 'translateZ(-32px) translate(16px, -16px)' }}
        />

        {/* Middle Electric Blue Plane */}
        <div
          className="absolute inset-0 rounded-2xl border border-[#3B82F6]/35 bg-gradient-to-br from-[#142038] to-[#12151E] shadow-xl"
          style={{ transform: 'translateZ(0px)' }}
        />

        {/* Front Interactive Focal Plane */}
        <div
          className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#2D364D] bg-[#141824] p-5 shadow-2xl"
          style={{ transform: 'translateZ(28px) translate(-10px, 10px)' }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" />
            </div>
            <Terminal className="h-4 w-4 text-[#64748B]" />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5 rounded-lg bg-[#0B0D12] px-3 py-2 border border-[#1E2436]">
              <Code2 className="h-4 w-4 text-[#3B82F6]" />
              <span className="font-mono text-xs text-[#E2E8F0]">Full-Stack Systems</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg bg-[#0B0D12] px-3 py-2 border border-[#1E2436]">
              <Layers className="h-4 w-4 text-[#8B5CF6]" />
              <span className="font-mono text-xs text-[#E2E8F0]">Production Projects</span>
            </div>
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] text-[#64748B]">
            <span>architecture.ts</span>
            <span className="text-[#3B82F6]">ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}
