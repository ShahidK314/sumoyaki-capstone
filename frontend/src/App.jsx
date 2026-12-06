import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import CreateOrderPage from './pages/CreateOrderPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import EditOrderPage from './pages/EditOrderPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/orders/new" replace />} />
      <Route path="/admin/orders" element={<OrdersPage />} />
      <Route path="/admin/orders/new" element={<CreateOrderPage />} />
      <Route path="/admin/orders/:orderCode" element={<OrderDetailPage />} />
      <Route path="/admin/orders/:orderCode/status" element={<OrderDetailPage />} />
      <Route path="/admin/orders/:orderCode/edit" element={<EditOrderPage />} />
      <Route path="/admin/daftar-pesanan" element={<Navigate to="/admin/orders" replace />} />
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
