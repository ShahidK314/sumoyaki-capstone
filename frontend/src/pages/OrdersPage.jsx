import React from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../components/layout/AdminShell';
import OrderCard from '../components/orders/OrderCard';
import OrderSummaryBar from '../components/orders/OrderSummaryBar';
import { Icon } from '../components/icons/SumoyakiIcons';
import { MOCK_ORDERS } from '../utils/mockOrderService';

export default function OrdersPage({ orders = MOCK_ORDERS }) {
  const safeOrders = Array.isArray(orders) ? orders : [];

  return (
    <AdminShell
      title="Daftar Pesanan"
      subtitle="Pantau seluruh pesanan Sumoyaki beserta status pengerjaan dan pembayarannya."
    >
      <div className="space-y-5">
        <OrderSummaryBar orders={safeOrders} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
              Semua Pesanan{' '}
              <span className="text-[13px] font-normal text-[#6F5A4A]">
                ({safeOrders.length} pesanan)
              </span>
            </h2>
          </div>

          <Link
            to="/admin/orders/new"
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] text-[#F9CB4B] text-[14px] font-bold transition-colors"
          >
            <Icon name="plus" size={18} />
            <span>Tambah Pesanan</span>
          </Link>
        </div>

        {safeOrders.length === 0 ? (
          <div
            role="status"
            className="rounded-2xl border border-[#EADCCB] bg-white p-8 text-center space-y-3"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF6EC] border border-[#EADCCB] text-[#AE3024]">
              <Icon name="orders" size={24} />
            </div>
            <h3 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
              Belum ada pesanan tercatat
            </h3>
            <p className="text-[14px] text-[#6F5A4A] max-w-md mx-auto">
              Pesanan yang dicatat secara manual atau melalui input chat AI akan muncul di halaman ini.
            </p>
            <div className="pt-1">
              <Link
                to="/admin/orders/new"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] text-[#F9CB4B] text-[14px] font-bold transition-colors"
              >
                <Icon name="plus" size={18} />
                <span>Catat Pesanan Pertama</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {safeOrders.map((order) => (
              <OrderCard key={order.id || order.order_code} order={order} />
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
