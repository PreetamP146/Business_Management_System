import { Plus, Package, Fish, IndianRupee } from 'lucide-react';

interface ActionTile {
  label: string;
  bg: string;
  border: string;
  iconBg: string;
  iconColor: string;
  icon: 'plus' | 'package' | 'fish' | 'rupee';
}

const actions: ActionTile[] = [
  {
    label: 'Record Sale',
    bg: '#ecfdf5',
    border: '#d1fae5',
    iconBg: '#16a34a',
    iconColor: '#ffffff',
    icon: 'plus',
  },
  {
    label: 'Add Purchase',
    bg: '#eff6ff',
    border: '#dbeafe',
    iconBg: '#dbeafe',
    iconColor: '#1d4ed8',
    icon: 'package',
  },
  {
    label: 'Add Stock',
    bg: '#fefce8',
    border: '#fef08a',
    iconBg: '#fef08a',
    iconColor: '#ca8a04',
    icon: 'fish',
  },
  {
    label: 'Add Expense',
    bg: '#f5f3ff',
    border: '#ede9fe',
    iconBg: '#ede9fe',
    iconColor: '#6d28d9',
    icon: 'rupee',
  },
];

export function QuickActions() {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: 14,
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <h2 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 700, color: '#111827' }}>
        Quick Actions
      </h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 12,
          flex: 1,
        }}
      >
        {actions.map((action) => (
          <button
            key={action.label}
            style={{
              backgroundColor: action.bg,
              border: `1px solid ${action.border}`,
              borderRadius: 12,
              padding: '16px 12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                backgroundColor: action.iconBg,
                color: action.iconColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {action.icon === 'plus' && <Plus size={18} strokeWidth={2.5} />}
              {action.icon === 'package' && <Package size={18} strokeWidth={2.2} />}
              {action.icon === 'fish' && <Fish size={18} strokeWidth={2.2} />}
              {action.icon === 'rupee' && <IndianRupee size={18} strokeWidth={2.2} />}
            </div>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: '#1f2937' }}>
              {action.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
