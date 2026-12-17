import { FormEvent, useRef, useState } from 'react';
import { Download, File, FileImage, FileSpreadsheet, FileText, Plus, Search, Trash2 } from 'lucide-react';
import { Badge, BizTag, BusinessSelect, confirmDelete, Empty, ErrorBox, Field, Modal, PageHead, Spinner } from '../components/ui';
import { useBusinesses } from '../context/BusinessContext';
import { api, qs } from '../lib/api';
import { daysUntil, fileSize, showDate } from '../lib/format';
import type { Doc } from '../lib/types';
import { useApi } from '../lib/useApi';

const CATS = ['License', 'Agreement', 'Loan', 'Scheme', 'Invoice', 'Tax', 'Other'];
const MAX_MB = 20;

function icon(d: Doc) {
  if (d.mime_type.startsWith('image/')) return <FileImage size={20} />;
  if (/sheet|excel|csv/.test(d.mime_type)) return <FileSpreadsheet size={20} />;
  if (d.mime_type.includes('pdf') || d.mime_type.includes('word') || d.mime_type.startsWith('text/')) return <FileText size={20} />;
  return <File size={20} />;
}

function UploadForm({ defaultBusiness, onClose, onSaved }: { defaultBusiness: number; onClose: () => void; onSaved: () => void }) {
  const { businesses } = useBusinesses();
  const fileRef = useRef<HTMLInputElement>(null);
  const [biz, setBiz] = useState(defaultBusiness);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATS[0]);
  const [expiry, setExpiry] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) return setError('Choose a file to upload');
    if (file.size > MAX_MB * 1024 * 1024) return setError(`File is larger than ${MAX_MB} MB`);
    const form = new FormData();
    form.set('file', file); form.set('title', title); form.set('category', category); form.set('notes', notes);
    if (biz) form.set('business_id', String(biz));
    if (expiry) form.set('expiry_date', expiry);
    setBusy(true); setError('');
    try { await api.upload('/documents', form); onSaved(); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  return (
    <Modal title="Upload document" onClose={onClose}>
      <form onSubmit={submit}>
        <ErrorBox message={error} />
        <div className="form-grid">
          <Field label="File (PDF, image, Word, Excel — up to 20 MB)" full><input ref={fileRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.csv,.txt" /></Field>
          <Field label="Title" full><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Defaults to the file name" /></Field>
          <Field label="Business"><BusinessSelect allowNone value={biz} onChange={setBiz} businesses={businesses} /></Field>
          <Field label="Category"><select value={category} onChange={(e) => setCategory(e.target.value)}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Expiry date (optional)"><input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} /></Field>
          <Field label="Notes"><input value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
        </div>
        <div className="modal-foot" style={{ padding: '18px 0 0', border: 'none' }}>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy}>{busy ? 'Uploading…' : 'Upload'}</button>
        </div>
      </form>
    </Modal>
  );
}

export function DocumentsPage() {
  const { selected } = useBusinesses();
  const [category, setCategory] = useState('');
  const [q, setQ] = useState('');
  const { data, loading, error, reload } = useApi<Doc[]>(`/documents${qs({ business_id: selected, category, q })}`);
  const [uploading, setUploading] = useState(false);
  const [actionError, setActionError] = useState('');

  return (
    <>
      <PageHead title="Documents" subtitle="Licences, agreements, bills and records — kept safely, with expiry reminders.">
        <button className="btn" onClick={() => setUploading(true)}><Plus size={16} /> Upload document</button>
      </PageHead>
      <ErrorBox message={error || actionError} />
      <div className="card">
        <div className="toolbar">
          <div className="search"><Search size={16} /><input placeholder="Search documents" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select className="inline" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category"><option value="">All categories</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        {loading && !data ? <Spinner /> : !data?.length ? <Empty title="No documents yet" hint="Upload licences, agreements and other papers." action={<button className="btn" onClick={() => setUploading(true)}><Plus size={16} /> Upload document</button>} /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Document</th><th>Business</th><th>Category</th><th>Expiry</th><th>Added</th><th /></tr></thead>
            <tbody>{data.map((d) => {
              const days = daysUntil(d.expiry_date);
              return (
                <tr key={d.id}>
                  <td><div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><span style={{ color: 'var(--gold-600)' }}>{icon(d)}</span><div><div className="cell-title">{d.title}</div><div className="cell-sub">{d.file_name} · {fileSize(d.size_bytes)}</div></div></div></td>
                  <td><BizTag business={d.business} /></td><td><Badge>{d.category}</Badge></td>
                  <td>{d.expiry_date ? <><div>{showDate(d.expiry_date)}</div>{days !== null && days <= 60 && <Badge kind={days < 0 ? 'expired' : 'unpaid'}>{days < 0 ? 'Expired' : `${days}d left`}</Badge>}</> : <span className="muted">—</span>}</td>
                  <td>{showDate(d.created_at)}</td>
                  <td className="right" style={{ whiteSpace: 'nowrap' }}>
                    <button className="icon-btn" aria-label="Download" title="Download" onClick={() => api.download(`/documents/${d.id}/download`, d.file_name).catch(() => setActionError('This file is not available for download (sample entry?)'))}><Download size={16} /></button>
                    <button className="icon-btn danger" aria-label="Delete" onClick={async () => { if (confirmDelete(`“${d.title}”`)) { try { await api.del(`/documents/${d.id}`); reload(); } catch (e) { setActionError((e as Error).message); } } }}><Trash2 size={16} /></button>
                  </td>
                </tr>);
            })}</tbody>
          </table></div>
        )}
      </div>
      {uploading && <UploadForm defaultBusiness={selected} onClose={() => setUploading(false)} onSaved={() => { setUploading(false); reload(); }} />}
    </>
  );
}
