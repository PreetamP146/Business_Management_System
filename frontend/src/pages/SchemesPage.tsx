import { useState } from 'react';
import { Banknote, Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge, BizTag, BusinessSelect, confirmDelete, Empty, ErrorBox, Field, Modal, PageHead, Spinner, StatCard } from '../components/ui';
import { useBusinesses } from '../context/BusinessContext';
import { api, qs } from '../lib/api';
import { dateOnly, rupees, rupeesShort, showDate, toApiDate, today } from '../lib/format';
import type { Scheme } from '../lib/types';
import { useApi } from '../lib/useApi';

const TYPES = ['subsidy', 'grant', 'loan', 'insurance'];
const STATUSES = ['applied', 'sanctioned', 'received', 'rejected'];

function SchemeForm({ initial, defaultBusiness, onClose, onSaved }: { initial?: Scheme; defaultBusiness: number; onClose: () => void; onSaved: () => void }) {
  const { businesses } = useBusinesses();
  const [f, setF] = useState({
    business_id: initial ? initial.business_id ?? 0 : defaultBusiness, name: initial?.name ?? '', department: initial?.department ?? '',
    scheme_type: initial?.scheme_type ?? 'subsidy', application_no: initial?.application_no ?? '', applied_on: dateOnly(initial?.applied_on),
    amount_sanctioned: initial?.amount_sanctioned ?? ('' as unknown as number), status: initial?.status ?? 'applied', notes: initial?.notes ?? '',
  });
  const [error, setError] = useState('');
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  async function save() {
    setError('');
    try {
      const body = { ...f, business_id: f.business_id || null, amount_sanctioned: Number(f.amount_sanctioned) || 0, applied_on: toApiDate(f.applied_on) };
      if (initial) await api.put(`/schemes/${initial.id}`, body); else await api.post('/schemes', body);
      onSaved();
    } catch (e) { setError((e as Error).message); }
  }
  return (
    <Modal title={initial ? 'Edit scheme' : 'Add government scheme'} onClose={onClose} footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn" onClick={save}>Save</button></>}>
      <ErrorBox message={error} />
      <div className="form-grid">
        <Field label="Business" full><BusinessSelect allowNone value={f.business_id} onChange={(v) => set('business_id', v)} businesses={businesses} /></Field>
        <Field label="Scheme name" full><input value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. PMMSY, PM-KUSUM" /></Field>
        <Field label="Department"><input value={f.department} onChange={(e) => set('department', e.target.value)} /></Field>
        <Field label="Type"><select value={f.scheme_type} onChange={(e) => set('scheme_type', e.target.value)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Application no."><input value={f.application_no} onChange={(e) => set('application_no', e.target.value)} /></Field>
        <Field label="Applied on"><input type="date" value={f.applied_on} onChange={(e) => set('applied_on', e.target.value)} /></Field>
        <Field label="Amount sanctioned (₹)"><input type="number" min="0" step="any" value={f.amount_sanctioned} onChange={(e) => set('amount_sanctioned', e.target.value as unknown as number)} /></Field>
        <Field label="Status"><select value={f.status} onChange={(e) => set('status', e.target.value)}>{STATUSES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Notes" full><textarea value={f.notes} onChange={(e) => set('notes', e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

function Receipts({ scheme, onClose, onChanged }: { scheme: Scheme; onClose: () => void; onChanged: () => void }) {
  const [f, setF] = useState({ received_on: today(), amount: '', reference: '' });
  const [error, setError] = useState('');
  const [list, setList] = useState(scheme.receipts ?? []);

  async function refresh() {
    const all = await api.get<Scheme[]>('/schemes');
    setList(all.find((s) => s.id === scheme.id)?.receipts ?? []);
    onChanged();
  }
  async function add() {
    setError('');
    try {
      await api.post(`/schemes/${scheme.id}/receipts`, { received_on: toApiDate(f.received_on), amount: Number(f.amount), reference: f.reference });
      setF({ ...f, amount: '', reference: '' });
      await refresh();
    } catch (e) { setError((e as Error).message); }
  }
  const received = list.reduce((s, r) => s + r.amount, 0);

  return (
    <Modal title={`Money received · ${scheme.name}`} onClose={onClose}>
      <ErrorBox message={error} />
      <p className="muted" style={{ marginTop: 0 }}>Sanctioned {rupees(scheme.amount_sanctioned)} · Received <b>{rupees(received)}</b></p>
      <div className="form-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr)) auto', alignItems: 'end', marginBottom: 16 }}>
        <Field label="Date"><input type="date" value={f.received_on} onChange={(e) => setF({ ...f, received_on: e.target.value })} /></Field>
        <Field label="Amount (₹)"><input type="number" min="0" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></Field>
        <Field label="Reference"><input value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} /></Field>
        <button className="btn" onClick={add}>Add</button>
      </div>
      {!list.length ? <p className="muted">No money received yet.</p> : (
        <table><thead><tr><th>Date</th><th>Reference</th><th className="right">Amount</th><th /></tr></thead>
          <tbody>{list.map((r) => (
            <tr key={r.id}><td>{showDate(r.received_on)}</td><td>{r.reference || '—'}</td><td className="right num"><b>{rupees(r.amount)}</b></td>
              <td className="right"><button className="icon-btn danger" aria-label="Delete receipt" onClick={async () => { if (confirmDelete('this receipt')) { try { await api.del(`/schemes/${scheme.id}/receipts/${r.id}`); await refresh(); } catch (e) { setError((e as Error).message); } } }}><Trash2 size={15} /></button></td></tr>))}</tbody>
        </table>
      )}
    </Modal>
  );
}

export function SchemesPage() {
  const { selected } = useBusinesses();
  const { data, loading, error, reload } = useApi<Scheme[]>(`/schemes${qs({ business_id: selected })}`);
  const [editing, setEditing] = useState<Scheme | 'new' | null>(null);
  const [receipts, setReceipts] = useState<Scheme | null>(null);
  const [actionError, setActionError] = useState('');
  const live = (data ?? []).filter((s) => s.status !== 'rejected');
  const sanctioned = live.reduce((s, x) => s + x.amount_sanctioned, 0);
  const received = live.reduce((s, x) => s + x.amount_received, 0);

  return (
    <>
      <PageHead title="Government Schemes" subtitle="Subsidies, grants and scheme loans — what was sanctioned and what has actually arrived.">
        <button className="btn" onClick={() => setEditing('new')}><Plus size={16} /> Add scheme</button>
      </PageHead>
      <ErrorBox message={error || actionError} />
      <div className="grid g3">
        <StatCard hero label="Received" value={rupeesShort(received)} icon={<Banknote size={16} />} sub="Money in the bank from schemes" />
        <StatCard label="Sanctioned" value={rupeesShort(sanctioned)} icon={<Banknote size={16} />} sub={`${live.length} scheme${live.length === 1 ? '' : 's'}`} />
        <StatCard label="Still to receive" value={rupeesShort(Math.max(0, sanctioned - received))} icon={<Banknote size={16} />} />
      </div>
      <div className="card mt">
        {loading && !data ? <Spinner /> : !data?.length ? <Empty title="No schemes tracked" hint="Add a scheme you have applied to or received money from." action={<button className="btn" onClick={() => setEditing('new')}><Plus size={16} /> Add scheme</button>} /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Scheme</th><th>Business</th><th>Type</th><th>Status</th><th style={{ width: 190 }}>Received</th><th className="right">Sanctioned</th><th /></tr></thead>
            <tbody>{data.map((s) => {
              const done = s.amount_sanctioned > 0 ? (s.amount_received / s.amount_sanctioned) * 100 : 0;
              return (
                <tr key={s.id}>
                  <td><div className="cell-title">{s.name}</div><div className="cell-sub">{[s.department, s.application_no].filter(Boolean).join(' · ') || '—'}</div></td>
                  <td><BizTag business={s.business} /></td><td style={{ textTransform: 'capitalize' }}>{s.scheme_type}</td>
                  <td><Badge kind={s.status}>{s.status}</Badge></td>
                  <td><div className="progress"><i style={{ width: `${Math.min(100, done)}%` }} /></div><div className="cell-sub num">{rupees(s.amount_received)} ({done.toFixed(0)}%)</div></td>
                  <td className="right num"><b>{rupees(s.amount_sanctioned)}</b></td>
                  <td className="right" style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setReceipts(s)}>Receipts</button>
                    <button className="icon-btn" aria-label="Edit" onClick={() => setEditing(s)}><Pencil size={16} /></button>
                    <button className="icon-btn danger" aria-label="Delete" onClick={async () => { if (confirmDelete(`“${s.name}” and its receipts`)) { try { await api.del(`/schemes/${s.id}`); reload(); } catch (e) { setActionError((e as Error).message); } } }}><Trash2 size={16} /></button>
                  </td>
                </tr>);
            })}</tbody>
          </table></div>
        )}
      </div>
      {editing && <SchemeForm initial={editing === 'new' ? undefined : editing} defaultBusiness={selected} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      {receipts && <Receipts scheme={receipts} onClose={() => setReceipts(null)} onChanged={reload} />}
    </>
  );
}
