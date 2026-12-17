import { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Search, Trash2, Undo2 } from 'lucide-react';
import { Badge, BizTag, BusinessSelect, confirmDelete, Empty, ErrorBox, Field, Modal, PageHead, Spinner } from '../components/ui';
import { useBusinesses } from '../context/BusinessContext';
import { api, qs } from '../lib/api';
import { dateOnly, rupees, rupees2, showDate, toApiDate, today } from '../lib/format';
import type { Invoice, InvoiceItem } from '../lib/types';
import { useApi } from '../lib/useApi';

const SALE_CATS = ['Fish Sales', 'Fingerling Sales', 'Broiler Sales', 'Egg Sales', 'Rice Sales', 'Bran & By-products', 'Tractor Sales', 'Rental & Service', 'Other Income'];
const PURCHASE_CATS = ['Feed', 'Chicks', 'Labour', 'Medicine & Lime', 'Vaccines & Medicine', 'Paddy Purchase', 'Electricity', 'Spare Parts', 'Fuel', 'Staff Salary', 'Repairs', 'Other Expense'];

const blankItem = (): InvoiceItem => ({ description: '', quantity: 1, unit: '', rate: 0 });

function InvoiceForm({ initial, defaultBusiness, onClose, onSaved }: { initial?: Invoice; defaultBusiness: number; onClose: () => void; onSaved: () => void }) {
  const { businesses } = useBusinesses();
  const [f, setF] = useState({
    business_id: initial?.business_id ?? defaultBusiness ?? 0,
    type: initial?.type ?? 'sale',
    invoice_no: initial?.invoice_no ?? '',
    party_name: initial?.party_name ?? '',
    category: initial?.category ?? '',
    issue_date: dateOnly(initial?.issue_date) || today(),
    due_date: dateOnly(initial?.due_date),
    gst_percent: initial?.gst_percent ?? 0,
    status: initial?.status ?? 'unpaid',
    notes: initial?.notes ?? '',
  });
  const [items, setItems] = useState<InvoiceItem[]>(initial?.items?.length ? initial.items : [blankItem()]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const subtotal = items.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.rate) || 0), 0);
  const tax = (subtotal * (Number(f.gst_percent) || 0)) / 100;
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const setItem = (i: number, patch: Partial<InvoiceItem>) => setItems((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  async function save() {
    setError('');
    setSaving(true);
    try {
      const body = { ...f, gst_percent: Number(f.gst_percent), issue_date: toApiDate(f.issue_date), due_date: toApiDate(f.due_date),
        items: items.map((i) => ({ description: i.description, quantity: Number(i.quantity), unit: i.unit, rate: Number(i.rate) })) };
      if (initial) await api.put(`/invoices/${initial.id}`, body);
      else await api.post('/invoices', body);
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal wide title={initial ? `Edit ${initial.invoice_no}` : 'New invoice'} onClose={onClose} footer={<>
      <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
      <button className="btn" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save invoice'}</button>
    </>}>
      <ErrorBox message={error} />
      <div className="form-grid">
        <Field label="Business"><BusinessSelect value={f.business_id} onChange={(v) => set('business_id', v)} businesses={businesses} /></Field>
        <Field label="Type">
          <select value={f.type} onChange={(e) => set('type', e.target.value as 'sale' | 'purchase')}>
            <option value="sale">Sale — money in (revenue)</option>
            <option value="purchase">Purchase — money out (expense)</option>
          </select>
        </Field>
        <Field label={f.type === 'sale' ? 'Customer' : 'Supplier'}><input value={f.party_name} onChange={(e) => set('party_name', e.target.value)} /></Field>
        <Field label="Category">
          <input list="inv-cats" value={f.category} onChange={(e) => set('category', e.target.value)} placeholder="Pick or type" />
          <datalist id="inv-cats">{(f.type === 'sale' ? SALE_CATS : PURCHASE_CATS).map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Issue date"><input type="date" value={f.issue_date} onChange={(e) => set('issue_date', e.target.value)} /></Field>
        <Field label="Due date (optional)"><input type="date" value={f.due_date} onChange={(e) => set('due_date', e.target.value)} /></Field>
        <Field label="Invoice no. (blank = auto)"><input value={f.invoice_no} onChange={(e) => set('invoice_no', e.target.value)} placeholder="e.g. SFF/S/2026/0026" /></Field>
        <Field label="Status">
          <select value={f.status} onChange={(e) => set('status', e.target.value as Invoice['status'])}>
            <option value="unpaid">Unpaid</option><option value="paid">Paid</option><option value="cancelled">Cancelled (excluded from P&L)</option>
          </select>
        </Field>
      </div>

      <h3 style={{ fontSize: 16, margin: '22px 0 8px' }}>Line items</h3>
      <div className="table-wrap"><table className="items-table">
        <thead><tr><th>Description</th><th style={{ width: 90 }}>Qty</th><th style={{ width: 90 }}>Unit</th><th style={{ width: 120 }}>Rate (₹)</th><th className="right" style={{ width: 120 }}>Amount</th><th style={{ width: 36 }} /></tr></thead>
        <tbody>{items.map((it, i) => (
          <tr key={i}>
            <td><input aria-label="Description" value={it.description} onChange={(e) => setItem(i, { description: e.target.value })} /></td>
            <td><input aria-label="Quantity" type="number" min="0" step="any" value={it.quantity} onChange={(e) => setItem(i, { quantity: e.target.value as unknown as number })} /></td>
            <td><input aria-label="Unit" value={it.unit} onChange={(e) => setItem(i, { unit: e.target.value })} placeholder="kg" /></td>
            <td><input aria-label="Rate" type="number" min="0" step="any" value={it.rate} onChange={(e) => setItem(i, { rate: e.target.value as unknown as number })} /></td>
            <td className="right num">{rupees2((Number(it.quantity) || 0) * (Number(it.rate) || 0))}</td>
            <td><button className="icon-btn danger" disabled={items.length === 1} onClick={() => setItems((p) => p.filter((_, j) => j !== i))} aria-label="Remove line"><Trash2 size={15} /></button></td>
          </tr>))}</tbody>
      </table></div>
      <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={() => setItems((p) => [...p, blankItem()])}><Plus size={14} /> Add line</button>

      <div className="totals-box num">
        <div><span>Subtotal</span><span>{rupees2(subtotal)}</span></div>
        <div><span>GST <input type="number" min="0" max="100" step="any" value={f.gst_percent} onChange={(e) => set('gst_percent', e.target.value as unknown as number)} style={{ width: 62, padding: '3px 6px' }} aria-label="GST percent" /> %</span><span>{rupees2(tax)}</span></div>
        <div className="grand"><span>Total</span><span>{rupees2(subtotal + tax)}</span></div>
      </div>
      <div className="field" style={{ marginTop: 14 }}><span>Notes</span><textarea value={f.notes} onChange={(e) => set('notes', e.target.value)} /></div>
    </Modal>
  );
}

export function InvoicesPage() {
  const { selected } = useBusinesses();
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const { data, loading, error, reload } = useApi<Invoice[]>(`/invoices${qs({ business_id: selected, type, status, q })}`);
  const [editing, setEditing] = useState<Invoice | 'new' | null>(null);
  const [actionError, setActionError] = useState('');

  const totals = useMemo(() => {
    const live = (data ?? []).filter((i) => i.status !== 'cancelled');
    return { sales: live.filter((i) => i.type === 'sale').reduce((s, i) => s + i.total, 0), purchases: live.filter((i) => i.type === 'purchase').reduce((s, i) => s + i.total, 0) };
  }, [data]);

  async function openEdit(id: number) {
    try { setEditing(await api.get<Invoice>(`/invoices/${id}`)); } catch (e) { setActionError((e as Error).message); }
  }
  async function act(fn: () => Promise<unknown>) {
    setActionError('');
    try { await fn(); reload(); } catch (e) { setActionError((e as Error).message); }
  }

  return (
    <>
      <PageHead title="Invoices" subtitle="Sales and purchases — these feed the Profit & Loss automatically.">
        <button className="btn" onClick={() => setEditing('new')}><Plus size={16} /> New invoice</button>
      </PageHead>
      <ErrorBox message={error || actionError} />
      <div className="card">
        <div className="toolbar">
          <div className="search"><Search size={16} /><input placeholder="Search party or invoice no." value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select className="inline" value={type} onChange={(e) => setType(e.target.value)} aria-label="Type"><option value="">All types</option><option value="sale">Sales</option><option value="purchase">Purchases</option></select>
          <select className="inline" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status"><option value="">All statuses</option><option value="unpaid">Unpaid</option><option value="paid">Paid</option><option value="cancelled">Cancelled</option></select>
          <span className="muted num" style={{ marginLeft: 'auto' }}>Sales {rupees(totals.sales)} · Purchases {rupees(totals.purchases)}</span>
        </div>
        {loading && !data ? <Spinner /> : !data?.length ? <Empty title="No invoices found" hint="Create your first invoice to start building the P&L." action={<button className="btn" onClick={() => setEditing('new')}><Plus size={16} /> New invoice</button>} /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Invoice</th><th>Business</th><th>Party</th><th>Category</th><th>Date</th><th>Status</th><th className="right">Total</th><th /></tr></thead>
            <tbody>{data.map((i) => (
              <tr key={i.id}>
                <td><div className="cell-title">{i.invoice_no}</div><Badge kind={i.type}>{i.type}</Badge></td>
                <td><BizTag business={i.business} /></td>
                <td>{i.party_name}</td><td>{i.category}</td>
                <td>{showDate(i.issue_date)}{i.status === 'unpaid' && i.due_date && <div className="cell-sub">Due {showDate(i.due_date)}</div>}</td>
                <td><Badge kind={i.status}>{i.status}</Badge></td>
                <td className="right num"><b>{rupees2(i.total)}</b>{i.tax > 0 && <div className="cell-sub">incl. GST {rupees2(i.tax)}</div>}</td>
                <td className="right" style={{ whiteSpace: 'nowrap' }}>
                  {i.status === 'unpaid' && <button className="icon-btn" title="Mark paid" aria-label="Mark paid" onClick={() => act(() => api.patch(`/invoices/${i.id}/status`, { status: 'paid' }))}><Check size={16} /></button>}
                  {i.status === 'paid' && <button className="icon-btn" title="Mark unpaid" aria-label="Mark unpaid" onClick={() => act(() => api.patch(`/invoices/${i.id}/status`, { status: 'unpaid' }))}><Undo2 size={16} /></button>}
                  <button className="icon-btn" title="Edit" aria-label="Edit" onClick={() => openEdit(i.id)}><Pencil size={16} /></button>
                  <button className="icon-btn danger" title="Delete" aria-label="Delete" onClick={() => confirmDelete(`invoice ${i.invoice_no}`) && act(() => api.del(`/invoices/${i.id}`))}><Trash2 size={16} /></button>
                </td>
              </tr>))}</tbody>
          </table></div>
        )}
      </div>
      {editing && <InvoiceForm initial={editing === 'new' ? undefined : editing} defaultBusiness={selected} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}
