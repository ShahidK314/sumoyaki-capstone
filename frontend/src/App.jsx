import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import CreateOrderPage from './pages/CreateOrderPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/orders/new" replace />} />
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
