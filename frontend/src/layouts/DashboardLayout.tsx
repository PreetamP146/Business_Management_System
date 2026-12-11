import { ReactNode } from 'react';
import {
  Home,
  Fish,
  Package,
  Coins,
  ReceiptText,
  BarChart3,
  Settings,
  ChevronDown,
  Plus,
  Bell,
  Leaf,
  LogOut,
} from 'lucide-react';
import { NavItemId } from '../types/dashboard';

interface DashboardLayoutProps {
  activeNav: NavItemId;
  onSelectNav: (id: NavItemId) => void;
  onAddEntry?: () => void;
  onLogout?: () => void;
  children: ReactNode;
}

const navItems: { id: NavItemId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'operations', label: 'Operations', icon: Fish },
  { id: 'stock', label: 'Stock', icon: Package },
  { id: 'money', label: 'Money', icon: Coins },
  { id: 'sales', label: 'Sales & Bill', icon: ReceiptText },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

export function DashboardLayout({
  activeNav,
  onSelectNav,
  onAddEntry,
  onLogout,
  children,
}: DashboardLayoutProps) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 224,
          backgroundColor: '#ffffff',
          borderRight: '1px solid #e5e7eb',
          display: 'flex',
          flexDirection: 'column',
          padding: '20px 14px',
          flexShrink: 0,
        }}
      >
        {/* Brand */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '4px 10px 22px',
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              backgroundColor: '#dcfce7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#16a34a',
              flexShrink: 0,
            }}
          >
            <Leaf size={18} strokeWidth={2.2} />
          </div>
          <div style={{ lineHeight: 1.15 }}>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>Business</div>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>Manager</div>
          </div>
        </div>

        {/* Main Nav */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectNav(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '11px 14px',
                  borderRadius: 10,
                  border: 'none',
                  backgroundColor: isActive ? '#16a34a' : 'transparent',
                  color: isActive ? '#ffffff' : '#374151',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: 14,
                  textAlign: 'left',
                  transition: 'background-color 0.15s ease',
                }}
              >
                <Icon size={18} strokeWidth={2} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div
            style={{
              height: 1,
              backgroundColor: '#e5e7eb',
              margin: '14px 8px',
            }}
          />

          <button
            onClick={() => onSelectNav('settings')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '11px 14px',
              borderRadius: 10,
              border: 'none',
              backgroundColor: activeNav === 'settings' ? '#16a34a' : 'transparent',
              color: activeNav === 'settings' ? '#ffffff' : '#374151',
              fontWeight: activeNav === 'settings' ? 600 : 500,
              fontSize: 14,
              textAlign: 'left',
            }}
          >
            <Settings size={18} strokeWidth={2} />
            <span>Settings</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top Bar */}
        <header
          style={{
            height: 68,
            backgroundColor: '#ffffff',
            borderBottom: '1px solid #e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 28px',
            flexShrink: 0,
          }}
        >
          {/* Business Selector */}
          <button
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 14px',
              borderRadius: 10,
              border: '1px solid #e5e7eb',
              backgroundColor: '#ffffff',
              fontSize: 14,
              fontWeight: 600,
              color: '#111827',
            }}
          >
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                backgroundColor: '#e0f2fe',
                color: '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Fish size={14} />
            </span>
            <span>My Fish Farm</span>
            <ChevronDown size={16} color="#6b7280" />
          </button>

          {/* Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button
              onClick={onAddEntry}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 18px',
                borderRadius: 10,
                border: 'none',
                backgroundColor: '#16a34a',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: 14,
              }}
            >
              <Plus size={16} strokeWidth={2.5} />
              <span>Add Entry</span>
            </button>

            <button
              aria-label="Notifications"
              style={{
                position: 'relative',
                width: 38,
                height: 38,
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#374151',
              }}
            >
              <Bell size={20} />
              <span
                style={{
                  position: 'absolute',
                  top: 7,
                  right: 8,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: '#ef4444',
                  border: '1.5px solid #ffffff',
                }}
              />
            </button>

            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                backgroundColor: '#f1f5f9',
                border: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: 13,
                color: '#334155',
              }}
            >
              PM
            </div>

            {onLogout && (
              <button
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  border: '1px solid #e5e7eb',
                  backgroundColor: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4b5563',
                }}
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        </header>

        {/* Page Body */}
        <main style={{ padding: '24px 28px', width: '100%', flex: 1 }}>
          {children}
        </main>
      </div>
    </div>
  );
}
