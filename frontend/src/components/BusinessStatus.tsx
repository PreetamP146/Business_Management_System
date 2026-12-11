import { Waves, Fish, Package } from 'lucide-react';

const statusRows = [
  { label: 'Total Ponds', value: 3, bg: '#e0f2fe', color: '#0284c7', Icon: Waves },
  { label: 'Active Batches', value: 5, bg: '#dcfce7', color: '#16a34a', Icon: Fish },
  { label: 'Stock Items', value: 8, bg: '#fef3c7', color: '#d97706', Icon: Package },
];

export function BusinessStatus() {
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
        Business Status
      </h2>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1 }}>
        {/* Metrics List */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {statusRows.map(({ label, value, bg, color, Icon }) => (
            <div
              key={label}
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 7,
                    backgroundColor: bg,
                    color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={15} />
                </span>
                <span style={{ fontSize: 13.5, fontWeight: 500, color: '#374151' }}>
                  {label}
                </span>
              </div>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#111827' }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Pond Illustration */}
        <div
          style={{
            width: 155,
            height: 155,
            borderRadius: 14,
            overflow: 'hidden',
            flexShrink: 0,
            backgroundColor: '#f0fdf4',
          }}
        >
          <svg viewBox="0 0 180 180" width="100%" height="100%" aria-hidden="true">
            <rect width="180" height="180" fill="#f0fdf4" />
            <path d="M0 110 Q90 85 180 110 L180 180 L0 180 Z" fill="#bef264" />
            <ellipse cx="88" cy="138" rx="74" ry="34" fill="#67e8f9" stroke="#22d3ee" strokeWidth="3" />
            {/* Cabin */}
            <rect x="115" y="64" width="42" height="32" rx="2" fill="#f59e0b" />
            <polygon points="110,66 136,44 162,66" fill="#92400e" />
            <rect x="128" y="76" width="12" height="20" fill="#78350f" />
            {/* Trees */}
            <rect x="28" y="68" width="6" height="24" fill="#78350f" />
            <circle cx="31" cy="56" r="18" fill="#4ade80" />
            <circle cx="52" cy="64" r="14" fill="#22c55e" />
            {/* Fish in pond */}
            <ellipse cx="86" cy="138" rx="14" ry="6" fill="#0f766e" />
            <polygon points="100,138 110,132 110,144" fill="#0f766e" />
          </svg>
        </div>
      </div>
    </div>
  );
}
