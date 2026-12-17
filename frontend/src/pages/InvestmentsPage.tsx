import { useState } from 'react';
import { Pencil, PiggyBank, Plus, Trash2 } from 'lucide-react';
import { RankBars } from '../components/charts';
import { BizTag, BusinessSelect, confirmDelete, Empty, ErrorBox, Field, Modal, PageHead, Spinner, StatCard } from '../components/ui';
import { useBusinesses } from '../context/BusinessContext';
import { api, qs } from '../lib/api';
import { dateOnly, rupees, rupeesShort, showDate, toApiDate, today } from '../lib/format';
import type { Investment } from '../lib/types';
import { useApi } from '../lib/useApi';

const CATS = ['Land & Civil', 'Building', 'Equipment', 'Livestock', 'Working Capital', 'Vehicles', 'Other'];
const SOURCES = ['Own funds', 'Loan', 'Govt scheme', 'Partner'];

function Form({ initial, defaultBusiness, onClose, onSaved }: { initial?: Investment; defaultBusiness: number; onClose: () => void; onSaved: () => void }) {
  const { businesses } = useBusinesses();
  const [f, setF] = useState({
    business_id: initial?.business_id ?? defaultBusiness, title: initial?.title ?? '', category: initial?.category ?? CATS[0],
    amount: initial?.amount ?? ('' as unknown as number), invested_on: dateOnly(initial?.invested_on) || today(), source: initial?.source ?? SOURCES[0], notes: initial?.notes ?? '',
  });
  const [error, setError] = useState('');
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  async function save() {
    setError('');
    try {
      const body = { ...f, amount: Number(f.amount), invested_on: toApiDate(f.invested_on) };
      if (initial) await api.put(`/investments/${initial.id}`, body); else await api.post('/investments', body);
      onSaved();
    } catch (e) { setError((e as Error).message); }
  }
  return (
    <Modal title={initial ? 'Edit investment' : 'Add investment'} onClose={onClose} footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn" onClick={save}>Save</button></>}>
      <ErrorBox message={error} />
      <div className="form-grid">
        <Field label="Business" full><BusinessSelect value={f.business_id} onChange={(v) => set('business_id', v)} businesses={businesses} /></Field>
        <Field label="What was it for?" full><input value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Pond excavation" /></Field>
        <Field label="Category"><select value={f.category} onChange={(e) => set('category', e.target.value)}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Funded from"><select value={f.source} onChange={(e) => set('source', e.target.value)}>{SOURCES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Amount (₹)"><input type="number" min="0" step="any" value={f.amount} onChange={(e) => set('amount', e.target.value as unknown as number)} /></Field>
        <Field label="Date"><input type="date" value={f.invested_on} onChange={(e) => set('invested_on', e.target.value)} /></Field>
        <Field label="Notes" full><textarea value={f.notes} onChange={(e) => set('notes', e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

export function InvestmentsPage() {
  const { selected } = useBusinesses();
  const { data, loading, error, reload } = useApi<Investment[]>(`/investments${qs({ business_id: selected })}`);
  const [editing, setEditing] = useState<Investment | 'new' | null>(null);
  const [actionError, setActionError] = useState('');
  const total = (data ?? []).reduce((s, i) => s + i.amount, 0);
  const byCat = Object.entries((data ?? []).reduce<Record<string, number>>((m, i) => ({ ...m, [i.category]: (m[i.category] ?? 0) + i.amount }), {})).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);

  return (
    <>
      <PageHead title="Investments" subtitle="Capital you put into each business — entered manually.">
        <button className="btn" onClick={() => setEditing('new')}><Plus size={16} /> Add investment</button>
      </PageHead>
      <ErrorBox message={error || actionError} />
      {loading && !data ? <Spinner /> : (
        <div className="grid g-main">
          <div className="card">
            {!data?.length ? <Empty title="No investments recorded" hint="Add land, equipment, buildings or working capital." action={<button className="btn" onClick={() => setEditing('new')}><Plus size={16} /> Add investment</button>} /> : (
              <div className="table-wrap"><table>
                <thead><tr><th>Investment</th><th>Business</th><th>Funded from</th><th>Date</th><th className="right">Amount</th><th /></tr></thead>
                <tbody>{data.map((i) => (
                  <tr key={i.id}>
                    <td><div className="cell-title">{i.title}</div><div className="cell-sub">{i.category}</div></td>
                    <td><BizTag business={i.business} /></td><td>{i.source || '—'}</td><td>{showDate(i.invested_on)}</td>
                    <td className="right num"><b>{rupees(i.amount)}</b></td>
                    <td className="right" style={{ whiteSpace: 'nowrap' }}>
                      <button className="icon-btn" aria-label="Edit" onClick={() => setEditing(i)}><Pencil size={16} /></button>
                      <button className="icon-btn danger" aria-label="Delete" onClick={async () => { if (confirmDelete(`“${i.title}”`)) { try { await api.del(`/investments/${i.id}`); reload(); } catch (e) { setActionError((e as Error).message); } } }}><Trash2 size={16} /></button>
                    </td>
                  </tr>))}</tbody>
                <tfoot><tr><td colSpan={4}>Total invested</td><td className="right num">{rupees(total)}</td><td /></tr></tfoot>
              </table></div>
            )}
          </div>
          <div style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
            <StatCard hero label="Total invested" value={rupeesShort(total)} icon={<PiggyBank size={16} />} sub={`${data?.length ?? 0} entries`} />
            <div className="card"><div className="card-head"><h3>By category</h3></div><RankBars rows={byCat} /></div>
          </div>
        </div>
      )}
      {editing && <Form initial={editing === 'new' ? undefined : editing} defaultBusiness={selected} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}
