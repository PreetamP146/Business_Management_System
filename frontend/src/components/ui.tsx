import { ReactNode, useEffect } from 'react';
import { FolderOpen, X } from 'lucide-react';
import { metaFor } from '../lib/business';
import type { Business } from '../lib/types';

export function PageHead({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{children}</div>
    </div>
  );
}

export function StatCard({ label, value, sub, icon, hero }: { label: string; value: string; sub?: ReactNode; icon: ReactNode; hero?: boolean }) {
  return (
    <div className={`card stat${hero ? ' hero' : ''}`}>
      <div className="label">
        <span className="ico">{icon}</span>
        {label}
      </div>
      <div className="value num">{value}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  );
}

export const Badge = ({ kind, children }: { kind?: string; children: ReactNode }) => <span className={`badge ${kind ?? ''}`}>{children}</span>;

export function BizTag({ business }: { business?: Business | null }) {
  if (!business) return <span className="biz-tag muted">Group level</span>;
  return (
    <span className="biz-tag">
      <i className="biz-dot" style={{ background: metaFor(business.kind).accent }} />
      {business.name}
    </span>
  );
}

export function Empty({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <FolderOpen size={34} />
      <h3>{title}</h3>
      {hint && <p style={{ margin: '0 0 14px' }}>{hint}</p>}
      {action}
    </div>
  );
}

export const Spinner = () => <div className="spinner" role="status" aria-label="Loading" />;
export const ErrorBox = ({ message }: { message: string }) => (message ? <div className="error-box" role="alert">{message}</div> : null);

export function Field({ label, children, full }: { label: string; children: ReactNode; full?: boolean }) {
  return (
    <label className={`field${full ? ' full' : ''}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Modal({ title, onClose, children, footer, wide }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function BusinessSelect({ value, onChange, businesses, allowNone }: { value: number; onChange: (id: number) => void; businesses: Business[]; allowNone?: boolean }) {
  return (
    <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {allowNone && <option value={0}>Group level (no specific business)</option>}
      {!allowNone && value === 0 && <option value={0}>Select business…</option>}
      {businesses.map((b) => (
        <option key={b.id} value={b.id}>{b.name}</option>
      ))}
    </select>
  );
}

export function confirmDelete(what: string): boolean {
  return window.confirm(`Delete ${what}? This cannot be undone.`);
}
