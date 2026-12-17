import { Award, ExternalLink } from 'lucide-react';
import type { Certification } from '../../types/profile';

interface CertificationsSectionProps {
  certifications: Certification[];
}

export function CertificationsSection({
  certifications,
}: CertificationsSectionProps) {
  if (certifications.length === 0) return null;

  return (
    <section
      id="certifications"
      className="bg-[#F8FAFC] py-14 border-b border-[#E2E8F0]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
            <Award className="h-5 w-5" />
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#111827]">
            Certifications
          </h2>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certifications.map((cert, idx) => (
            <div
              key={`${cert.name}-${idx}`}
              className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5"
            >
              <div>
                <h3 className="font-display text-base font-bold text-[#111827]">
                  {cert.name}
                </h3>
                {cert.issuer && (
                  <p className="mt-1 text-sm font-medium text-[#64748B]">
                    {cert.issuer}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                <span className="text-xs font-semibold text-[#64748B]">
                  {cert.date || 'Verified'}
                </span>
                {cert.credential_url && (
                  <a
                    href={cert.credential_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Credential
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
