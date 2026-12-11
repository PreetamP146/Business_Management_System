import { MonthlyComparison } from '../types/dashboard';

const data: MonthlyComparison[] = [
  { month: 'Aug', income: 3.8, expense: 2.2 },
  { month: 'Sep', income: 4.5, expense: 2.6 },
  { month: 'Oct', income: 5.0, expense: 3.1 },
  { month: 'Nov', income: 5.2, expense: 3.1 },
  { month: 'Dec', income: 5.5, expense: 3.7 },
  { month: 'Jan', income: 7.6, expense: 4.4 },
];

const yTicks = [10, 8, 6, 4, 2, 0];

export function IncomeExpenseChart() {
  const maxVal = 10;

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: 14,
        padding: '18px 20px',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 18,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#111827' }}>
          Income vs Expense
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 13, color: '#374151' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                backgroundColor: '#22c55e',
                display: 'inline-block',
              }}
            />
            Income
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                backgroundColor: '#f87171',
                display: 'inline-block',
              }}
            />
            Expense
          </span>
        </div>
      </div>

      {/* Chart Area */}
      <div style={{ display: 'flex', gap: 12, height: 186 }}>
        {/* Y-Axis */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            paddingBottom: 24,
            fontSize: 12,
            color: '#6b7280',
            textAlign: 'right',
            width: 28,
            flexShrink: 0,
          }}
        >
          {yTicks.map((tick) => (
            <span key={tick}>{tick === 0 ? '0' : `${tick}L`}</span>
          ))}
        </div>

        {/* Bars + Grid */}
        <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              flex: 1,
              position: 'relative',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-around',
              borderBottom: '1px solid #e5e7eb',
            }}
          >
            {/* Horizontal grid lines */}
            {yTicks.slice(0, -1).map((tick) => (
              <div
                key={tick}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: `${(tick / maxVal) * 100}%`,
                  borderTop: '1px solid #f3f4f6',
                  pointerEvents: 'none',
                }}
              />
            ))}

            {/* Bar groups */}
            {data.map((item) => (
              <div
                key={item.month}
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 6,
                  height: '100%',
                  zIndex: 1,
                }}
              >
                <div
                  title={`Income: ₹${item.income}L`}
                  style={{
                    width: 22,
                    height: `${(item.income / maxVal) * 100}%`,
                    background: 'linear-gradient(180deg, #4ade80 0%, #86efac 100%)',
                    borderRadius: '5px 5px 0 0',
                  }}
                />
                <div
                  title={`Expense: ₹${item.expense}L`}
                  style={{
                    width: 22,
                    height: `${(item.expense / maxVal) * 100}%`,
                    background: 'linear-gradient(180deg, #f87171 0%, #fca5a5 100%)',
                    borderRadius: '5px 5px 0 0',
                  }}
                />
              </div>
            ))}
          </div>

          {/* X-Axis Labels */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-around',
              paddingTop: 8,
              fontSize: 12,
              color: '#4b5563',
            }}
          >
            {data.map((item) => (
              <span key={item.month}>{item.month}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
