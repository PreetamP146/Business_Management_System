import { Fish, ShoppingBag, Pill } from 'lucide-react';
import { RecentEntry } from '../types/dashboard';

const entries: RecentEntry[] = [
  {
    id: '1',
    title: 'Fish Sale – 500 kg',
    date: '31 Jan 2025',
    amount: '+₹2,50,000',
    type: 'income',
    category: 'fish',
  },
  {
    id: '2',
    title: 'Feed Purchase',
    date: '30 Jan 2025',
    amount: '-₹75,000',
    type: 'expense',
    category: 'feed',
  },
  {
    id: '3',
    title: 'Medicine Purchase',
    date: '28 Jan 2025',
    amount: '-₹12,500',
    type: 'expense',
    category: 'medicine',
  },
];

const iconStyleMap = {
  fish: { bg: '#e0f2fe', color: '#0284c7', Icon: Fish },
  feed: { bg: '#fef3c7', color: '#d97706', Icon: ShoppingBag },
  medicine: { bg: '#f3e8ff', color: '#7e22ce', Icon: Pill },
};

export function RecentEntries() {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: 14,
        padding: '18px 20px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#111827' }}>
          Recent Entries
        </h2>
        <button
          style={{
            border: 'none',
            backgroundColor: 'transparent',
            color: '#2563eb',
            fontSize: 13,
            fontWeight: 600,
            padding: 0,
          }}
        >
          View All
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {entries.map((entry) => {
          const { bg, color, Icon } = iconStyleMap[entry.category];
          const isIncome = entry.type === 'income';
          return (
            <div
              key={entry.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: 10,
                backgroundColor: '#f9fafb',
                border: '1px solid #f3f4f6',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    backgroundColor: bg,
                    color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={18} />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>
                    {entry.title}
                  </div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
                    {entry.date}
                  </div>
                </div>
              </div>

              <span
                style={{
                  padding: '6px 12px',
                  borderRadius: 8,
                  fontSize: 13.5,
                  fontWeight: 700,
                  backgroundColor: isIncome ? '#dcfce7' : '#fee2e2',
                  color: isIncome ? '#15803d' : '#b91c1c',
                }}
              >
                {entry.amount}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
