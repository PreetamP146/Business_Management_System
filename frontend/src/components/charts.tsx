import { useState } from 'react';
import { monthLabel, rupees, rupeesShort } from '../lib/format';
import type { MonthPoint } from '../lib/types';

export const REVENUE_COLOR = '#1f7a5c';
export const EXPENSE_COLOR = '#e8892b';
export const PROFIT_COLOR = '#0d3b2e';

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

/** Grouped revenue / expense bars per month with a profit line. Hover (or focus) a month for exact figures. */
export function MonthlyChart({ data }: { data: MonthPoint[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 760, H = 300, L = 62, R = 14, T = 14, B = 32;
  if (data.length === 0) return <p className="muted">No invoice data yet.</p>;

  const maxV = niceMax(Math.max(...data.flatMap((d) => [d.revenue, d.expenses, d.profit])));
  const minV = Math.min(0, ...data.map((d) => d.profit));
  const lo = minV < 0 ? -niceMax(-minV) : 0;
  const y = (v: number) => T + (1 - (v - lo) / (maxV - lo)) * (H - T - B);
  const band = (W - L - R) / data.length;
  const bw = Math.min(22, band * 0.32);
  const ticks = Array.from({ length: 5 }, (_, i) => lo + ((maxV - lo) * i) / 4);
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${L + band * i + band / 2},${y(d.profit)}`).join(' ');

  return (
    <div style={{ position: 'relative' }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Monthly revenue, expenses and profit">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#ece7d8" strokeDasharray={t === 0 ? '' : '3 4'} />
            <text x={L - 8} y={y(t) + 4} textAnchor="end">{rupeesShort(t)}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = L + band * i + band / 2;
          return (
            <g key={d.month} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}>
              <rect x={L + band * i} y={T} width={band} height={H - T - B} fill={hover === i ? 'rgba(200,162,74,.10)' : 'transparent'} />
              <rect x={cx - bw - 1.5} y={y(Math.max(d.revenue, 0))} width={bw} height={Math.max(1, y(0) - y(d.revenue))} rx={3} fill={REVENUE_COLOR} />
              <rect x={cx + 1.5} y={y(Math.max(d.expenses, 0))} width={bw} height={Math.max(1, y(0) - y(d.expenses))} rx={3} fill={EXPENSE_COLOR} />
              <text x={cx} y={H - 10} textAnchor="middle">{monthLabel(d.month)}</text>
            </g>
          );
        })}
        <path d={line} fill="none" stroke={PROFIT_COLOR} strokeWidth={2.2} strokeLinejoin="round" />
        {data.map((d, i) => (
          <circle key={d.month} cx={L + band * i + band / 2} cy={y(d.profit)} r={3.4} fill="#fff" stroke={PROFIT_COLOR} strokeWidth={2} />
        ))}
      </svg>
      {hover !== null && (
        <div className="chart-tip" style={{ left: `${Math.min(78, ((L + band * hover + band / 2) / W) * 100)}%`, top: 0, transform: 'translateX(-50%)' }}>
          <b>{monthLabel(data[hover].month, true)}</b>
          <div><span>Revenue</span><span>{rupees(data[hover].revenue)}</span></div>
          <div><span>Expenses</span><span>{rupees(data[hover].expenses)}</span></div>
          <div><span>Profit</span><span>{rupees(data[hover].profit)}</span></div>
        </div>
      )}
      <div className="legend" style={{ marginTop: 10 }}>
        <span><i style={{ background: REVENUE_COLOR }} />Revenue</span>
        <span><i style={{ background: EXPENSE_COLOR }} />Expenses</span>
        <span><i style={{ background: PROFIT_COLOR, borderRadius: 99, height: 3, width: 14, verticalAlign: 'middle' }} />Profit</span>
      </div>
    </div>
  );
}

/** Ranked horizontal bars — values are labelled directly, so no legend is needed. */
export function RankBars({ rows, color = REVENUE_COLOR }: { rows: { label: string; value: number }[]; color?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (rows.length === 0) return <p className="muted">Nothing to show yet.</p>;
  return (
    <div>
      {rows.map((r) => (
        <div className="rank-row" key={r.label}>
          <span style={{ fontWeight: 500 }}>{r.label}</span>
          <span className="num muted">{rupeesShort(r.value)}</span>
          <div className="progress"><i style={{ width: `${(r.value / max) * 100}%`, background: color }} /></div>
        </div>
      ))}
    </div>
  );
}
