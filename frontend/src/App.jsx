import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import CreateOrderPage from './pages/CreateOrderPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import EditOrderPage from './pages/EditOrderPage';
import AiExtractPage from './pages/AiExtractPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AnalyticsPage from './pages/AnalyticsPage';
import NotFoundPage from './pages/NotFoundPage';
import AppErrorBoundary from './components/layout/AppErrorBoundary';
import AdminAuthGuard from './components/layout/AdminAuthGuard';
import { AuthProvider, useAuth } from './context/AuthContext';

function LoginRoute() {
  const { setAuthenticatedAdmin } = useAuth();
  return <LoginPage onLoginSuccess={setAuthenticatedAdmin} />;
}

export function AppRoutes({
  enforceAuth = import.meta.env.MODE !== 'test',
  fetchSession,
  performLogout,
  initialAdmin = null,
} = {}) {
  return (
    <AuthProvider
      enforceAuth={enforceAuth}
      fetchSession={fetchSession}
      performLogout={performLogout}
      initialAdmin={initialAdmin}
    >
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/pelanggan" element={<Navigate to="/" replace />} />
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/admin/login" element={<Navigate to="/login" replace />} />
        <Route path="/lacak" element={<OrderTrackingPage />} />
        <Route path="/track" element={<Navigate to="/lacak" replace />} />
        <Route element={<AdminAuthGuard />}>
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/orders" element={<OrdersPage />} />
          <Route path="/admin/dashboard" element={<DashboardPage />} />
          <Route path="/admin/analytics" element={<AnalyticsPage />} />
          <Route path="/admin/analysis" element={<Navigate to="/admin/analytics" replace />} />
          <Route path="/admin/analisis" element={<Navigate to="/admin/analytics" replace />} />
          <Route path="/admin/orders/new" element={<CreateOrderPage />} />
          <Route path="/admin/orders/:orderCode" element={<OrderDetailPage />} />
          <Route path="/admin/orders/:orderCode/status" element={<OrderDetailPage />} />
          <Route path="/admin/orders/:orderCode/edit" element={<EditOrderPage />} />
          <Route path="/admin/ai-extract" element={<AiExtractPage />} />
          <Route path="/admin/input-cepat" element={<Navigate to="/admin/ai-extract" replace />} />
          <Route path="/admin/daftar-pesanan" element={<Navigate to="/admin/orders" replace />} />
          <Route path="/admin/catat-pesanan" element={<Navigate to="/admin/orders/new" replace />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppErrorBoundary>
  );
}
