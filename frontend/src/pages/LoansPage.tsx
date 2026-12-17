import { useState } from 'react';
import { Landmark, Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge, BizTag, BusinessSelect, confirmDelete, Empty, ErrorBox, Field, Modal, PageHead, Spinner, StatCard } from '../components/ui';
import { useBusinesses } from '../context/BusinessContext';
import { api, qs } from '../lib/api';
import { dateOnly, pct, rupees, rupeesShort, showDate, toApiDate, today } from '../lib/format';
import type { Loan } from '../lib/types';
import { useApi } from '../lib/useApi';

const TYPES = ['Term loan', 'Equipment loan', 'Kisan Credit Card', 'Working capital', 'Personal / Family', 'Other'];

function LoanForm({ initial, defaultBusiness, onClose, onSaved }: { initial?: Loan; defaultBusiness: number; onClose: () => void; onSaved: () => void }) {
  const { businesses } = useBusinesses();
  const [f, setF] = useState({
    business_id: initial ? initial.business_id ?? 0 : defaultBusiness, lender: initial?.lender ?? '', loan_type: initial?.loan_type ?? TYPES[0],
    principal: initial?.principal ?? ('' as unknown as number), interest_rate: initial?.interest_rate ?? ('' as unknown as number),
    tenure_months: initial?.tenure_months ?? ('' as unknown as number), emi: initial?.emi ?? ('' as unknown as number),
    start_date: dateOnly(initial?.start_date) || today(), status: initial?.status ?? 'active', notes: initial?.notes ?? '',
  });
  const [error, setError] = useState('');
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  async function save() {
    setError('');
    try {
      const body = { ...f, business_id: f.business_id || null, principal: Number(f.principal), interest_rate: Number(f.interest_rate), tenure_months: Number(f.tenure_months) || 0, emi: Number(f.emi) || 0, start_date: toApiDate(f.start_date) };
      if (initial) await api.put(`/loans/${initial.id}`, body); else await api.post('/loans', body);
      onSaved();
    } catch (e) { setError((e as Error).message); }
  }
  return (
    <Modal title={initial ? 'Edit loan' : 'Add loan'} onClose={onClose} footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn" onClick={save}>Save</button></>}>
      <ErrorBox message={error} />
      <div className="form-grid">
        <Field label="Business" full><BusinessSelect allowNone value={f.business_id} onChange={(v) => set('business_id', v)} businesses={businesses} /></Field>
        <Field label="Lender (bank / person)"><input value={f.lender} onChange={(e) => set('lender', e.target.value)} /></Field>
        <Field label="Loan type"><select value={f.loan_type} onChange={(e) => set('loan_type', e.target.value)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Principal (₹)"><input type="number" min="0" step="any" value={f.principal} onChange={(e) => set('principal', e.target.value as unknown as number)} /></Field>
        <Field label="Interest rate (% p.a.)"><input type="number" min="0" step="any" value={f.interest_rate} onChange={(e) => set('interest_rate', e.target.value as unknown as number)} /></Field>
        <Field label="Tenure (months)"><input type="number" min="0" value={f.tenure_months} onChange={(e) => set('tenure_months', e.target.value as unknown as number)} /></Field>
        <Field label="EMI (₹, optional)"><input type="number" min="0" step="any" value={f.emi} onChange={(e) => set('emi', e.target.value as unknown as number)} /></Field>
        <Field label="Start date"><input type="date" value={f.start_date} onChange={(e) => set('start_date', e.target.value)} /></Field>
        <Field label="Status"><select value={f.status} onChange={(e) => set('status', e.target.value as Loan['status'])}><option value="active">Active</option><option value="closed">Closed</option></select></Field>
        <Field label="Notes" full><textarea value={f.notes} onChange={(e) => set('notes', e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

function LoanDetail({ id, onClose, onChanged }: { id: number; onClose: () => void; onChanged: () => void }) {
  const { data: l, reload, error } = useApi<Loan>(`/loans/${id}`);
  const [f, setF] = useState({ paid_on: today(), principal_paid: '', interest_paid: '', notes: '' });
  const [err, setErr] = useState('');

  async function add() {
    setErr('');
    try {
      await api.post(`/loans/${id}/payments`, { paid_on: toApiDate(f.paid_on), principal_paid: Number(f.principal_paid) || 0, interest_paid: Number(f.interest_paid) || 0, notes: f.notes });
      setF({ ...f, principal_paid: '', interest_paid: '', notes: '' });
      reload(); onChanged();
    } catch (e) { setErr((e as Error).message); }
  }
  async function remove(pid: number) {
    if (!confirmDelete('this repayment')) return;
    try { await api.del(`/loans/${id}/payments/${pid}`); reload(); onChanged(); } catch (e) { setErr((e as Error).message); }
  }

  return (
    <Modal wide title={l ? `${l.lender} · ${l.loan_type}` : 'Loan'} onClose={onClose}>
      <ErrorBox message={error || err} />
      {!l ? <Spinner /> : (
        <>
          <div className="grid g4" style={{ marginBottom: 18 }}>
            <div><div className="muted">Principal</div><b className="num">{rupees(l.principal)}</b></div>
            <div><div className="muted">Principal repaid</div><b className="num">{rupees(l.principal_paid)}</b></div>
            <div><div className="muted">Interest paid</div><b className="num">{rupees(l.interest_paid)}</b></div>
            <div><div className="muted">Outstanding</div><b className="num neg">{rupees(l.outstanding)}</b></div>
          </div>
          {l.status === 'active' && (
            <div className="card" style={{ background: 'var(--green-50)', boxShadow: 'none', marginBottom: 18 }}>
              <h3 style={{ fontSize: 16, marginBottom: 10 }}>Record a repayment</h3>
              <div className="form-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))' }}>
                <Field label="Date"><input type="date" value={f.paid_on} onChange={(e) => setF({ ...f, paid_on: e.target.value })} /></Field>
                <Field label="Principal (₹)"><input type="number" min="0" value={f.principal_paid} onChange={(e) => setF({ ...f, principal_paid: e.target.value })} /></Field>
                <Field label="Interest (₹)"><input type="number" min="0" value={f.interest_paid} onChange={(e) => setF({ ...f, interest_paid: e.target.value })} /></Field>
                <div className="field" style={{ justifyContent: 'flex-end' }}><button className="btn" onClick={add}>Add</button></div>
              </div>
            </div>
          )}
          {!l.payments?.length ? <p className="muted">No repayments recorded yet.</p> : (
            <table>
              <thead><tr><th>Date</th><th className="right">Principal</th><th className="right">Interest</th><th className="right">Total</th><th /></tr></thead>
              <tbody>{l.payments.map((p) => (
                <tr key={p.id}><td>{showDate(p.paid_on)}{p.notes && <div className="cell-sub">{p.notes}</div>}</td>
                  <td className="right num">{rupees(p.principal_paid)}</td><td className="right num">{rupees(p.interest_paid)}</td>
                  <td className="right num"><b>{rupees(p.principal_paid + p.interest_paid)}</b></td>
                  <td className="right"><button className="icon-btn danger" aria-label="Delete repayment" onClick={() => remove(p.id)}><Trash2 size={15} /></button></td></tr>))}</tbody>
            </table>
          )}
        </>
      )}
    </Modal>
  );
}

export function LoansPage() {
  const { selected } = useBusinesses();
  const { data, loading, error, reload } = useApi<Loan[]>(`/loans${qs({ business_id: selected })}`);
  const [editing, setEditing] = useState<Loan | 'new' | null>(null);
  const [detail, setDetail] = useState<number | null>(null);
  const [actionError, setActionError] = useState('');
  const active = (data ?? []).filter((l) => l.status === 'active');
  const outstanding = active.reduce((s, l) => s + l.outstanding, 0);
  const borrowed = (data ?? []).reduce((s, l) => s + l.principal, 0);
  const interest = (data ?? []).reduce((s, l) => s + l.interest_paid, 0);

  return (
    <>
      <PageHead title="Loans" subtitle="Everything borrowed, repaid and still owed.">
        <button className="btn" onClick={() => setEditing('new')}><Plus size={16} /> Add loan</button>
      </PageHead>
      <ErrorBox message={error || actionError} />
      <div className="grid g3">
        <StatCard hero label="Outstanding" value={rupeesShort(outstanding)} icon={<Landmark size={16} />} sub={`${active.length} active loan${active.length === 1 ? '' : 's'}`} />
        <StatCard label="Total borrowed" value={rupeesShort(borrowed)} icon={<Landmark size={16} />} sub="All loans, incl. closed" />
        <StatCard label="Interest paid so far" value={rupeesShort(interest)} icon={<Landmark size={16} />} />
      </div>
      <div className="card mt">
        {loading && !data ? <Spinner /> : !data?.length ? <Empty title="No loans recorded" action={<button className="btn" onClick={() => setEditing('new')}><Plus size={16} /> Add loan</button>} /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Lender</th><th>Business</th><th>Rate</th><th>Started</th><th style={{ width: 200 }}>Repaid</th><th className="right">Outstanding</th><th>Status</th><th /></tr></thead>
            <tbody>{data.map((l) => {
              const done = l.principal > 0 ? (l.principal_paid / l.principal) * 100 : 0;
              return (
                <tr key={l.id}>
                  <td><button className="btn-link" style={{ all: 'unset', cursor: 'pointer' }} onClick={() => setDetail(l.id)}><div className="cell-title">{l.lender}</div><div className="cell-sub">{l.loan_type} · {rupees(l.principal)}</div></button></td>
                  <td><BizTag business={l.business} /></td><td className="num">{pct(l.interest_rate)}</td><td>{showDate(l.start_date)}</td>
                  <td><div className="progress gold"><i style={{ width: `${Math.min(100, done)}%` }} /></div><div className="cell-sub">{done.toFixed(0)}% of principal</div></td>
                  <td className="right num"><b>{rupees(l.outstanding)}</b></td><td><Badge kind={l.status}>{l.status}</Badge></td>
                  <td className="right" style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setDetail(l.id)}>Repayments</button>
                    <button className="icon-btn" aria-label="Edit" onClick={() => setEditing(l)}><Pencil size={16} /></button>
                    <button className="icon-btn danger" aria-label="Delete" onClick={async () => { if (confirmDelete(`the ${l.lender} loan and its repayments`)) { try { await api.del(`/loans/${l.id}`); reload(); } catch (e) { setActionError((e as Error).message); } } }}><Trash2 size={16} /></button>
                  </td>
                </tr>);
            })}</tbody>
          </table></div>
        )}
      </div>
      {editing && <LoanForm initial={editing === 'new' ? undefined : editing} defaultBusiness={selected} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      {detail !== null && <LoanDetail id={detail} onClose={() => setDetail(null)} onChanged={reload} />}
    </>
  );
}
