import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminAuthGuard() {
  const { enforceAuth, status, admin } = useAuth();
  const location = useLocation();

  if (!enforceAuth) {
    return <Outlet />;
  }

  if (status === 'checking') {
    return (
      <div className="min-h-screen bg-[#FBF4EA] text-[#2B1A10] flex items-center justify-center p-4">
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl bg-white border border-[#EADCCB] px-6 py-5 shadow-sm text-center space-y-2"
        >
          <p className="font-heading text-[16px] font-semibold text-[#2B1A10]">
            Memeriksa sesi Admin...
          </p>
          <p className="text-[13px] text-[#6F5A4A]">Mohon tunggu sebentar.</p>
        </div>
      </div>
    );
  }

  if (status !== 'authenticated' || !admin) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
