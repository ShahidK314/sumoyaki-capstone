import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../components/layout/AdminShell';
import OrderCard from '../components/orders/OrderCard';
import OrderSummaryBar from '../components/orders/OrderSummaryBar';
import OrderFiltersBar from '../components/orders/OrderFiltersBar';
import { Icon } from '../components/icons/SumoyakiIcons';
import { MOCK_ORDERS } from '../utils/mockOrderService';

export function filterOrders(
  orders,
  { searchQuery = '', statusFilter = 'ALL', paymentFilter = 'ALL', dateFrom = '', dateTo = '' } = {}
) {
  const normalizedQuery = typeof searchQuery === 'string' ? searchQuery.trim().toLowerCase() : '';

  return orders.filter((order) => {
    if (normalizedQuery) {
      const name = String(order?.customer_name || '').toLowerCase();
      const code = String(order?.order_code || '').toLowerCase();
      if (!name.includes(normalizedQuery) && !code.includes(normalizedQuery)) {
        return false;
      }
    }

    if (statusFilter && statusFilter !== 'ALL' && order?.status !== statusFilter) {
      return false;
    }

    if (paymentFilter && paymentFilter !== 'ALL' && order?.payment_status !== paymentFilter) {
      return false;
    }

    const orderDate = String(order?.fulfillment_date || '');
    if (dateFrom && orderDate < dateFrom) {
      return false;
    }
    if (dateTo && orderDate > dateTo) {
      return false;
    }

    return true;
  });
}

export default function OrdersPage({ orders = MOCK_ORDERS }) {
  const safeOrders = useMemo(() => (Array.isArray(orders) ? orders : []), [orders]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filteredOrders = useMemo(
    () =>
      filterOrders(safeOrders, {
        searchQuery,
        statusFilter,
        paymentFilter,
        dateFrom,
        dateTo,
      }),
    [safeOrders, searchQuery, statusFilter, paymentFilter, dateFrom, dateTo]
  );

  const hasSearch = searchQuery.trim().length > 0;
  const hasFilterControls =
    statusFilter !== 'ALL' || paymentFilter !== 'ALL' || Boolean(dateFrom) || Boolean(dateTo);
  const hasAnyCriteria = hasSearch || hasFilterControls;

  const handleResetAll = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setPaymentFilter('ALL');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <AdminShell
      title="Daftar Pesanan"
      subtitle="Pantau seluruh pesanan Sumoyaki beserta status pengerjaan dan pembayarannya."
    >
      <div className="space-y-5">
        <OrderSummaryBar orders={safeOrders} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#6F5A4A]">
              <Icon name="search" size={18} />
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama pelanggan atau kode pesanan"
              aria-label="Cari nama pelanggan atau kode pesanan"
              className="w-full min-h-[44px] rounded-xl border border-[#EADCCB] bg-white shadow-2xs pl-10 pr-11 text-[14px] text-[#2B1A10] placeholder:text-[#756050] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AE3024]/30 focus-visible:border-[#AE3024]"
            />
            {hasSearch && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus kata kunci pencarian"
                className="absolute inset-y-0 right-1 flex items-center justify-center min-w-[40px] rounded-lg text-[#6F5A4A] hover:text-[#2B1A10] cursor-pointer"
              >
                <Icon name="x" size={16} />
              </button>
            )}
          </div>

          <Link
            to="/admin/orders/new"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] text-white text-[14px] font-bold shadow-2xs transition-colors shrink-0"
          >
            <Icon name="plus" size={18} />
            <span>Tambah Pesanan</span>
          </Link>
        </div>

        <OrderFiltersBar
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          paymentFilter={paymentFilter}
          onPaymentChange={setPaymentFilter}
          dateFrom={dateFrom}
          onDateFromChange={setDateFrom}
          dateTo={dateTo}
          onDateToChange={setDateTo}
          hasActiveFilters={hasAnyCriteria}
          onReset={handleResetAll}
        />

        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
            Semua Pesanan{' '}
            <span className="text-[13px] font-normal text-[#6F5A4A]">
              {hasAnyCriteria
                ? `(${filteredOrders.length} dari ${safeOrders.length} pesanan)`
                : `(${safeOrders.length} pesanan)`}
            </span>
          </h2>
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
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] text-white text-[14px] font-bold transition-colors"
              >
                <Icon name="plus" size={18} />
                <span>Catat Pesanan Pertama</span>
              </Link>
            </div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div
            role="status"
            className="rounded-2xl border border-[#EADCCB] bg-white p-8 text-center space-y-3"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF6EC] border border-[#EADCCB] text-[#AE3024]">
              <Icon name="search" size={24} />
            </div>
            <h3 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
              Tidak ada pesanan yang cocok
            </h3>
            <p className="text-[14px] text-[#6F5A4A] max-w-md mx-auto">
              {hasSearch
                ? `Tidak ditemukan pesanan untuk kata kunci "${searchQuery.trim()}" dengan kriteria filter saat ini.`
                : 'Tidak ada pesanan yang sesuai dengan kombinasi filter status dan tanggal yang dipilih.'}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl border border-[#EADCCB] bg-[#FFF6EC] hover:bg-[#FFE9D9] text-[#2B1A10] text-[14px] font-bold transition-colors cursor-pointer"
              >
                Reset Pencarian & Filter
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOrders.map((order) => (
              <OrderCard key={order.id || order.order_code} order={order} />
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
