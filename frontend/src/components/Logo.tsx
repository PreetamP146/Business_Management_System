/**
 * Maharana Group logo — "Sunrise Fields": a rising sun with rays over two field lines.
 * `tone="light"` is for dark backgrounds, `"warm"` for the orange sunrise hero.
 */
type Tone = 'dark' | 'light' | 'warm';

const colors: Record<Tone, { sun: string; field: string }> = {
  dark: { sun: '#e8892b', field: '#1d5c45' },
  light: { sun: '#f2a04a', field: '#7fc9a8' },
  warm: { sun: '#fff3d6', field: '#fff3d6' }, // on the orange sunrise hero
};

/** `size` is the height in px; the mark is 68:56. */
export function LogoMark({ size = 40, tone = 'dark' }: { size?: number; tone?: Tone }) {
  const c = colors[tone];
  return (
    <svg width={(size * 68) / 56} height={size} viewBox="0 0 68 56" role="img" aria-label="Maharana Group logo">
      <path d="M8 40a26 26 0 0 1 52 0z" fill={c.sun} />
      <g stroke={c.sun} strokeWidth="3" strokeLinecap="round">
        <path d="M34 4v6M12 12l4 4M56 12l-4 4M2 28h6M60 28h6" />
      </g>
      <path d="M4 46h60M12 52h44" stroke={c.field} strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

interface LogoProps {
  size?: number;
  tone?: Tone;
  compact?: boolean;
}

export function Logo({ size = 40, tone = 'dark', compact = false }: LogoProps) {
  return (
    <div className={`logo logo-${tone}`}>
      <LogoMark size={size} tone={tone} />
      {!compact && (
        <div className="logo-text">
          <span className="logo-name">Maharana</span>
          <span className="logo-sub">Group</span>
        </div>
      )}
    </div>
  );
}
