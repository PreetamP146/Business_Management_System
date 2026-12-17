import { useState } from 'react';
import { MonthlyChart } from '../components/charts';
import { ErrorBox, PageHead, Spinner, StatCard } from '../components/ui';
import { useBusinesses } from '../context/BusinessContext';
import { qs } from '../lib/api';
import { metaFor } from '../lib/business';
import { monthLabel, pct, rupees, rupeesShort } from '../lib/format';
import type { PnL } from '../lib/types';
import { useApi } from '../lib/useApi';
import { Percent, Scale, TrendingDown, TrendingUp } from 'lucide-react';

const year = new Date().getFullYear();

export function ProfitLossPage() {
  const { selected, byId } = useBusinesses();
  const [from, setFrom] = useState(`${year}-01-01`);
  const [to, setTo] = useState(`${year}-12-31`);
  const { data: p, loading, error } = useApi<PnL>(`/pnl${qs({ business_id: selected, from, to })}`);

  return (
    <>
      <PageHead title="Profit & Loss" subtitle={`Built automatically from invoices · ${selected ? byId(selected)?.name : 'all businesses'} · GST excluded`}>
        <input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} aria-label="From" style={{ width: 'auto' }} />
        <input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} aria-label="To" style={{ width: 'auto' }} />
      </PageHead>
      <ErrorBox message={error} />
      {loading && !p ? <Spinner /> : p && (
        <>
          <div className="grid g4">
            <StatCard label="Revenue" value={rupeesShort(p.totals.revenue)} icon={<TrendingUp size={16} />} sub="Sales invoices" />
            <StatCard label="Expenses" value={rupeesShort(p.totals.expenses)} icon={<TrendingDown size={16} />} sub="Purchase invoices" />
            <StatCard hero label="Net profit" value={rupeesShort(p.totals.profit)} icon={<Scale size={16} />} sub={p.totals.profit >= 0 ? 'Profit' : 'Loss'} />
            <StatCard label="Profit margin" value={pct(p.totals.margin)} icon={<Percent size={16} />} sub="of revenue" />
          </div>

          <div className="card mt">
            <div className="card-head"><h3>Monthly trend</h3></div>
            <MonthlyChart data={p.monthly} />
          </div>

          <div className="grid g2 mt">
            <div className="card">
              <div className="card-head"><h3>Income</h3></div>
              <table><tbody>
                {p.revenue_by_category.map((r) => <tr key={r.category}><td>{r.category}</td><td className="right num">{rupees(r.amount)}</td></tr>)}
              </tbody><tfoot><tr><td>Total revenue</td><td className="right num">{rupees(p.totals.revenue)}</td></tr></tfoot></table>
            </div>
            <div className="card">
              <div className="card-head"><h3>Expenses</h3></div>
              <table><tbody>
                {p.expenses_by_category.map((r) => <tr key={r.category}><td>{r.category}</td><td className="right num">{rupees(r.amount)}</td></tr>)}
              </tbody><tfoot><tr><td>Total expenses</td><td className="right num">{rupees(p.totals.expenses)}</td></tr></tfoot></table>
            </div>
          </div>

          <div className="card mt">
            <div className="card-head"><h3>By business</h3></div>
            <div className="table-wrap"><table>
              <thead><tr><th>Business</th><th className="right">Revenue</th><th className="right">Expenses</th><th className="right">Profit</th><th className="right">Invested</th><th className="right">Return</th></tr></thead>
              <tbody>{p.businesses.map((b) => (
                <tr key={b.business_id}>
                  <td><span className="biz-tag"><i className="biz-dot" style={{ background: metaFor(b.kind).accent }} />{b.name}</span></td>
                  <td className="right num">{rupees(b.revenue)}</td><td className="right num">{rupees(b.expenses)}</td>
                  <td className={`right num ${b.profit < 0 ? 'neg' : 'pos'}`}><b>{rupees(b.profit)}</b></td>
                  <td className="right num">{rupees(b.invested)}</td>
                  <td className="right num">{b.invested > 0 ? pct((b.profit / b.invested) * 100) : '—'}</td>
                </tr>))}</tbody>
            </table></div>
          </div>

          <div className="card mt">
            <div className="card-head"><h3>Month by month</h3></div>
            <div className="table-wrap"><table>
              <thead><tr><th>Month</th><th className="right">Revenue</th><th className="right">Expenses</th><th className="right">Profit</th></tr></thead>
              <tbody>{p.monthly.map((m) => (
                <tr key={m.month}><td>{monthLabel(m.month, true)}</td><td className="right num">{rupees(m.revenue)}</td><td className="right num">{rupees(m.expenses)}</td>
                  <td className={`right num ${m.profit < 0 ? 'neg' : 'pos'}`}>{rupees(m.profit)}</td></tr>))}</tbody>
            </table></div>
          </div>
        </>
      )}
    </>
  );
}
