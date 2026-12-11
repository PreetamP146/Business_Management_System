import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { DashboardLayout } from './layouts/DashboardLayout';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { clearAuth, getAccessToken } from './services/authService';
import { NavItemId } from './types/dashboard';

const routeByNav: Record<NavItemId, string> = {
  home: '/home',
  operations: '/operations',
  stock: '/stock',
  money: '/money',
  sales: '/sales-and-bill',
  reports: '/reports',
  settings: '/settings',
};

const navByRoute: Record<string, NavItemId> = {
  '/home': 'home',
  '/operations': 'operations',
  '/stock': 'stock',
  '/money': 'money',
  '/sales-and-bill': 'sales',
  '/reports': 'reports',
  '/settings': 'settings',
};

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: 14,
        padding: 28,
      }}
    >
      <h2 style={{ margin: '0 0 8px' }}>{title}</h2>
      <p style={{ margin: 0, color: '#6b7280', fontSize: 14 }}>
        This section is ready to be connected to the backend API.
      </p>
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeNav: NavItemId = navByRoute[location.pathname] ?? 'home';

  function handleLogout() {
    clearAuth();
    navigate('/login', { replace: true });
  }

  return (
    <DashboardLayout
      activeNav={activeNav}
      onSelectNav={(id) => navigate(routeByNav[id])}
      onLogout={handleLogout}
    >
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<DashboardPage />} />
        <Route path="/operations" element={<PlaceholderPage title="Operations" />} />
        <Route path="/stock" element={<PlaceholderPage title="Stock" />} />
        <Route path="/money" element={<PlaceholderPage title="Money" />} />
        <Route path="/sales-and-bill" element={<PlaceholderPage title="Sales & Bill" />} />
        <Route path="/reports" element={<PlaceholderPage title="Reports" />} />
        <Route path="/settings" element={<PlaceholderPage title="Settings" />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </DashboardLayout>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={getAccessToken() ? <Navigate to="/home" replace /> : <LoginPage />}
        />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
