import type { ReactNode } from 'react';

interface PortfolioLinkProps {
  href?: string | null;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  external?: boolean;
}

export function normalizePortfolioHref(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('mailto:') || trimmed.startsWith('tel:')) {
    return trimmed;
  }

  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function PortfolioLink({
  href,
  children,
  className = '',
  ariaLabel,
  external = true,
}: PortfolioLinkProps) {
  const safeHref = normalizePortfolioHref(href);
  if (!safeHref) return null;

  const isMailOrTel =
    safeHref.startsWith('mailto:') || safeHref.startsWith('tel:');

  return (
    <a
      href={safeHref}
      aria-label={ariaLabel}
      className={className}
      {...(external && !isMailOrTel
        ? { target: '_blank', rel: 'noopener noreferrer' }
        : {})}
    >
      {children}
    </a>
  );
}
