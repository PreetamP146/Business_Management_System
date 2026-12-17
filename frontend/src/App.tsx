import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { InvestmentsPage } from './pages/InvestmentsPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { LandingPage } from './pages/LandingPage';
import { LoansPage } from './pages/LoansPage';
import { LoginPage } from './pages/LoginPage';
import { ProfitLossPage } from './pages/ProfitLossPage';
import { SchemesPage } from './pages/SchemesPage';
import { clearAuth, getAccessToken } from './services/authService';

function Shell() {
  const navigate = useNavigate();
  return (
    <AppLayout
      onLogout={() => {
        clearAuth();
        navigate('/', { replace: true });
      }}
    />
  );
}

export function App() {
  const signedIn = !!getAccessToken();
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage signedIn={signedIn} />} />
        <Route path="/login" element={signedIn ? <Navigate to="/app/dashboard" replace /> : <LoginPage />} />
        <Route path="/app" element={<ProtectedRoute><Shell /></ProtectedRoute>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="profit-loss" element={<ProfitLossPage />} />
          <Route path="invoices" element={<InvoicesPage />} />
          <Route path="investments" element={<InvestmentsPage />} />
          <Route path="loans" element={<LoansPage />} />
          <Route path="schemes" element={<SchemesPage />} />
          <Route path="documents" element={<DocumentsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
