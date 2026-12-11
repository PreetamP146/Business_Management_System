import { TrendingUp, ChevronDown, Layers, IndianRupee } from 'lucide-react';

interface KpiItem {
  label: string;
  value: string;
  bg: string;
  border: string;
  iconBg: string;
  iconColor: string;
  valueColor: string;
  icon: 'up' | 'down' | 'layers' | 'bag';
}

const kpis: KpiItem[] = [
  {
    label: 'Total Income',
    value: '₹12,80,000',
    bg: '#ecfdf5',
    border: '#d1fae5',
    iconBg: '#bbf7d0',
    iconColor: '#16a34a',
    valueColor: '#111827',
    icon: 'up',
  },
  {
    label: 'Total Expense',
    value: '₹7,65,000',
    bg: '#fef2f2',
    border: '#fee2e2',
    iconBg: '#fecaca',
    iconColor: '#dc2626',
    valueColor: '#111827',
    icon: 'down',
  },
  {
    label: 'Investment',
    value: '₹5,00,000',
    bg: '#eff6ff',
    border: '#dbeafe',
    iconBg: '#bfdbfe',
    iconColor: '#2563eb',
    valueColor: '#111827',
    icon: 'layers',
  },
  {
    label: 'Profit',
    value: '₹5,15,000',
    bg: '#f5f3ff',
    border: '#ede9fe',
    iconBg: '#ddd6fe',
    iconColor: '#7c3aed',
    valueColor: '#16a34a',
    icon: 'bag',
  },
];

export function KpiCards() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: 16,
      }}
    >
      {kpis.map((item) => (
        <div
          key={item.label}
          style={{
            backgroundColor: item.bg,
            border: `1px solid ${item.border}`,
            borderRadius: 14,
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              backgroundColor: item.iconBg,
              color: item.iconColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {item.icon === 'up' && <TrendingUp size={20} strokeWidth={2.3} />}
            {item.icon === 'down' && <ChevronDown size={22} strokeWidth={2.5} />}
            {item.icon === 'layers' && <Layers size={20} strokeWidth={2.2} />}
            {item.icon === 'bag' && <IndianRupee size={20} strokeWidth={2.3} />}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
              {item.label}
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: item.valueColor,
                letterSpacing: '-0.02em',
              }}
            >
              {item.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
