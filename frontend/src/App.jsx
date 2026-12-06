import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import CreateOrderPage from './pages/CreateOrderPage';
import OrdersPage from './pages/OrdersPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/orders/new" replace />} />
      <Route path="/admin/orders" element={<OrdersPage />} />
      <Route path="/admin/daftar-pesanan" element={<Navigate to="/admin/orders" replace />} />
      <Route path="/admin/orders/new" element={<CreateOrderPage />} />
      <Route path="/admin/catat-pesanan" element={<Navigate to="/admin/orders/new" replace />} />
      <Route path="*" element={<Navigate to="/admin/orders/new" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
