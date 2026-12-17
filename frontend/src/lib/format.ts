const inr0 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const rupees = (n: number | null | undefined) => inr0.format(n ?? 0);
export const rupees2 = (n: number | null | undefined) => inr2.format(n ?? 0);

/** Compact Indian notation: ₹1.25 Cr, ₹8.4 L, ₹12.5 K */
export function rupeesShort(n: number | null | undefined): string {
  const v = n ?? 0;
  const a = Math.abs(v);
  const s = v < 0 ? '-' : '';
  if (a >= 1e7) return `${s}₹${(a / 1e7).toFixed(2)} Cr`;
  if (a >= 1e5) return `${s}₹${(a / 1e5).toFixed(2)} L`;
  if (a >= 1e3) return `${s}₹${(a / 1e3).toFixed(1)} K`;
  return `${s}₹${a.toFixed(0)}`;
}

export const pct = (n: number | null | undefined) => `${(n ?? 0).toFixed(1)}%`;

/** API timestamps look like 2026-03-04T00:00:00Z — keep the date part (no timezone shifting). */
export const dateOnly = (s: string | null | undefined) => (s ? s.slice(0, 10) : '');
export const toApiDate = (d: string) => (d ? `${d}T00:00:00Z` : null);
export const today = () => new Date().toISOString().slice(0, 10);

export function showDate(s: string | null | undefined): string {
  const d = dateOnly(s);
  if (!d) return '—';
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function monthLabel(ym: string, long = false): string {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-IN', { month: 'short', ...(long ? { year: 'numeric' } : {}), timeZone: 'UTC' });
}

export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function daysUntil(s: string | null | undefined): number | null {
  const d = dateOnly(s);
  if (!d) return null;
  const [y, m, day] = d.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, day) - Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000);
}
