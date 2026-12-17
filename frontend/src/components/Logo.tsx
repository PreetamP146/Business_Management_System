import { useId } from 'react';

/**
 * Maharana Group emblem: two peaks forming an "M" with a rising sun between them,
 * over a wavy line (water / fields) — inside a gold-ringed deep-green roundel.
 */
export function LogoMark({ size = 40 }: { size?: number }) {
  const gid = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Maharana Group logo">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a6b52" />
          <stop offset="1" stopColor="#0b3226" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill={`url(#${gid})`} stroke="#c8a24a" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="25.5" fill="none" stroke="#c8a24a" strokeOpacity=".35" strokeWidth=".8" />
      <circle cx="32" cy="22" r="5.5" fill="#e3bd62" />
      <polyline points="16,45 16,23 32,39 48,23 48,45" fill="none" stroke="#faf7ef" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 51 q3 -3 6 0 t6 0 t6 0 t6 0" fill="none" stroke="#c8a24a" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

interface LogoProps {
  size?: number;
  /** "light" text is for dark backgrounds */
  tone?: 'dark' | 'light';
  compact?: boolean;
}

export function Logo({ size = 40, tone = 'dark', compact = false }: LogoProps) {
  return (
    <div className={`logo logo-${tone}`}>
      <LogoMark size={size} />
      {!compact && (
        <div className="logo-text">
          <span className="logo-name">Maharana</span>
          <span className="logo-sub">Group</span>
        </div>
      )}
    </div>
  );
}
