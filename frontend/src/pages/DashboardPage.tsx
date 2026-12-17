import { Link } from 'react-router-dom';
import { AlertTriangle, Banknote, Landmark, PiggyBank, TrendingUp, Wallet } from 'lucide-react';
import { MonthlyChart, RankBars } from '../components/charts';
import { Badge, Empty, ErrorBox, PageHead, Spinner, StatCard } from '../components/ui';
import { useBusinesses } from '../context/BusinessContext';
import { metaFor } from '../lib/business';
import { daysUntil, pct, rupees, rupeesShort, showDate } from '../lib/format';
import { qs } from '../lib/api';
import type { DashboardData } from '../lib/types';
import { useApi } from '../lib/useApi';

export function DashboardPage() {
  const { selected, byId, businesses } = useBusinesses();
  const { data: d, loading, error } = useApi<DashboardData>(`/dashboard${qs({ business_id: selected })}`);
  const scope = selected ? byId(selected)?.name ?? '' : 'the whole group';

  if (loading && !d) return <Spinner />;
  if (!d) return <ErrorBox message={error || 'No data'} />;
  const t = d.totals;

  return (
    <>
      <PageHead title="Dashboard" subtitle={`Performance of ${scope}`} />
      <ErrorBox message={error} />

      <div className="grid g4">
        <StatCard hero label="Net profit" value={rupeesShort(t.profit)} icon={<TrendingUp size={16} />} sub={`${pct(t.margin)} margin on ${rupeesShort(t.revenue)} revenue`} />
        <StatCard label="Invested" value={rupeesShort(d.total_invested)} icon={<PiggyBank size={16} />} sub={`Return on investment ${pct(d.roi)}`} />
        <StatCard label="Loans outstanding" value={rupeesShort(d.loan_outstanding)} icon={<Landmark size={16} />} sub={`of ${rupeesShort(d.loan_principal)} borrowed`} />
        <StatCard label="Govt. scheme money" value={rupeesShort(d.scheme_received)} icon={<Banknote size={16} />} sub={`of ${rupeesShort(d.scheme_sanctioned)} sanctioned`} />
      </div>

      <div className="grid g-main mt">
        <div className="card">
          <div className="card-head"><h3>Revenue, expenses & profit</h3><small>From invoices, by month</small></div>
          <MonthlyChart data={d.monthly} />
        </div>
        <div className="card">
          <div className="card-head"><h3>Cash position</h3><small>Unpaid invoices</small></div>
          <div className="list-row"><span><Wallet size={15} style={{ verticalAlign: -2 }} /> To receive</span><b className="num pos">{rupees(d.receivable)}</b></div>
          <div className="list-row"><span><Wallet size={15} style={{ verticalAlign: -2 }} /> To pay</span><b className="num neg">{rupees(d.payable)}</b></div>
          <div className="list-row"><span>Net</span><b className="num">{rupees(d.receivable - d.payable)}</b></div>
          <div className="card-head" style={{ marginTop: 22 }}><h3>Expiring documents</h3></div>
          {d.expiring_docs.length === 0 ? <p className="muted" style={{ margin: 0 }}>Nothing expires in the next 60 days.</p> : d.expiring_docs.map((x) => {
            const days = daysUntil(x.expiry_date);
            return (
              <div className="list-row" key={x.id}>
                <span><AlertTriangle size={14} style={{ verticalAlign: -2, color: 'var(--gold-600)' }} /> {x.title}</span>
                <Badge kind={days !== null && days < 0 ? 'expired' : 'unpaid'}>{days !== null && days < 0 ? 'Expired' : `${days}d left`}</Badge>
              </div>
            );
          })}
        </div>
      </div>

      {!selected && (
        <div className="card mt">
          <div className="card-head"><h3>Business-wise profit</h3><small>{businesses.length} businesses</small></div>
          <div className="grid g4">
            {d.businesses.map((b) => {
              const m = metaFor(b.kind);
              return (
                <div key={b.business_id} style={{ borderLeft: `4px solid ${m.accent}`, paddingLeft: 14 }}>
                  <div className="muted" style={{ display: 'flex', gap: 6, alignItems: 'center', fontWeight: 600 }}>{m.icon(15)} {b.name}</div>
                  <div className="num" style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, color: b.profit < 0 ? 'var(--danger)' : 'var(--green-900)' }}>{rupeesShort(b.profit)}</div>
                  <div className="cell-sub num">Revenue {rupeesShort(b.revenue)} · Invested {rupeesShort(b.invested)}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid g2 mt">
        <div className="card">
          <div className="card-head"><h3>Top revenue sources</h3></div>
          <RankBars rows={d.revenue_by_category.slice(0, 5).map((r) => ({ label: r.category, value: r.amount }))} />
        </div>
        <div className="card">
          <div className="card-head"><h3>Biggest expenses</h3></div>
          <RankBars color="#c8a24a" rows={d.expenses_by_category.slice(0, 5).map((r) => ({ label: r.category, value: r.amount }))} />
        </div>
      </div>

      <div className="card mt">
        <div className="card-head"><h3>Recent invoices</h3><Link to="/app/invoices" className="btn btn-ghost btn-sm">View all</Link></div>
        {d.recent_invoices.length === 0 ? <Empty title="No invoices yet" /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Invoice</th><th>Business</th><th>Party</th><th>Date</th><th>Status</th><th className="right">Amount</th></tr></thead>
            <tbody>{d.recent_invoices.map((r) => (
              <tr key={r.id}>
                <td><span className="cell-title">{r.invoice_no}</span> <Badge kind={r.type}>{r.type}</Badge></td>
                <td>{r.business}</td><td>{r.party_name}</td><td>{showDate(r.issue_date)}</td>
                <td><Badge kind={r.status}>{r.status}</Badge></td>
                <td className={`right num ${r.type === 'sale' ? 'pos' : ''}`}>{r.type === 'sale' ? '+' : '−'} {rupees(r.total)}</td>
              </tr>))}</tbody>
          </table></div>
        )}
      </div>
    </>
  );
}
