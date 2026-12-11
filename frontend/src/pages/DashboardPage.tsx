import { Calendar, ChevronDown } from 'lucide-react';
import { KpiCards } from '../components/KpiCards';
import { IncomeExpenseChart } from '../components/IncomeExpenseChart';
import { QuickActions } from '../components/QuickActions';
import { RecentEntries } from '../components/RecentEntries';
import { BusinessStatus } from '../components/BusinessStatus';

export function DashboardPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Greeting & Date Picker */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#111827' }}>
            Good Morning, Preetam 👋
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#4b5563' }}>
            Here is your business overview today.
          </p>
        </div>

        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '9px 14px',
            borderRadius: 10,
            border: '1px solid #e5e7eb',
            backgroundColor: '#ffffff',
            fontSize: 13.5,
            fontWeight: 500,
            color: '#1f2937',
          }}
        >
          <Calendar size={16} color="#4b5563" />
          <span>01 Jan 2025 – 31 Jan 2025</span>
          <ChevronDown size={16} color="#6b7280" />
        </button>
      </div>

      {/* KPI Cards */}
      <KpiCards />

      {/* Middle Row: Chart + Quick Actions */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.65fr) minmax(0, 1fr)',
          gap: 18,
        }}
      >
        <IncomeExpenseChart />
        <QuickActions />
      </div>

      {/* Bottom Row: Recent Entries + Business Status */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)',
          gap: 18,
        }}
      >
        <RecentEntries />
        <BusinessStatus />
      </div>
    </div>
  );
}
