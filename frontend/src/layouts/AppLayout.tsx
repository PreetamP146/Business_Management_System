import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Banknote, FileText, FolderOpen, Landmark, LayoutDashboard, LogOut, Menu, PiggyBank, ReceiptText, TrendingUp } from 'lucide-react';
import { Logo } from '../components/Logo';
import { BusinessProvider, useBusinesses } from '../context/BusinessContext';
import { metaFor } from '../lib/business';
import { getStoredUser } from '../services/authService';

const nav = [
  { label: 'Overview', items: [
    { to: '/app/dashboard', text: 'Dashboard', icon: LayoutDashboard },
    { to: '/app/profit-loss', text: 'Profit & Loss', icon: TrendingUp },
  ] },
  { label: 'Money', items: [
    { to: '/app/invoices', text: 'Invoices', icon: ReceiptText },
    { to: '/app/investments', text: 'Investments', icon: PiggyBank },
    { to: '/app/loans', text: 'Loans', icon: Landmark },
    { to: '/app/schemes', text: 'Govt. Schemes', icon: Banknote },
  ] },
  { label: 'Records', items: [{ to: '/app/documents', text: 'Documents', icon: FolderOpen }] },
];

function BusinessSwitch() {
  const { businesses, selected, setSelected } = useBusinesses();
  return (
    <div className="biz-switch" role="tablist" aria-label="Filter by business">
      <button className={`chip${selected === 0 ? ' on' : ''}`} onClick={() => setSelected(0)} role="tab" aria-selected={selected === 0}>
        <FileText size={14} /> All businesses
      </button>
      {businesses.map((b) => (
        <button key={b.id} className={`chip${selected === b.id ? ' on' : ''}`} onClick={() => setSelected(b.id)} role="tab" aria-selected={selected === b.id}>
          {metaFor(b.kind).icon(14)} {b.name}
        </button>
      ))}
    </div>
  );
}

export function AppLayout({ onLogout }: { onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const user = getStoredUser();
  const initials = (user?.name ?? 'U').split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase();

  return (
    <BusinessProvider>
      <div className="app">
        {open && <div className="scrim" onClick={() => setOpen(false)} />}
        <aside className={`sidebar${open ? ' open' : ''}`}>
          <Logo tone="light" size={42} />
          <nav className="nav" onClick={() => setOpen(false)}>
            {nav.map((g) => (
              <div key={g.label} style={{ display: 'contents' }}>
                <div className="nav-label">{g.label}</div>
                {g.items.map(({ to, text, icon: Icon }) => (
                  <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>
                    <Icon size={18} /> {text}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
          <div className="sidebar-foot">
            <div className="avatar">{initials}</div>
            <div className="who"><b>{user?.name ?? 'User'}</b><span>{user?.role ?? ''}</span></div>
            <button className="icon-btn" onClick={onLogout} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
          </div>
        </aside>
        <div className="main">
          <header className="topbar">
            <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
            <BusinessSwitch />
          </header>
          <main className="content"><Outlet /></main>
        </div>
      </div>
    </BusinessProvider>
  );
}
