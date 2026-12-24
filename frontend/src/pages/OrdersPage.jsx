import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../components/layout/AdminShell';
import OrderCard from '../components/orders/OrderCard';
import OrderSummaryBar from '../components/orders/OrderSummaryBar';
import OrderFiltersBar from '../components/orders/OrderFiltersBar';
import { Icon } from '../components/icons/SumoyakiIcons';
import { MOCK_ORDERS } from '../utils/mockOrderService';
import ExportOrdersButton from '../components/orders/ExportOrdersButton';
import { exportOrdersExcel, fetchOrdersList } from '../api/ordersApi';

const DEFAULT_USE_API = import.meta.env.MODE !== 'test';

function sortOrdersNewestFirst(list) {
  return [...list].sort((a, b) => {
    const at = a?.created_at ? new Date(a.created_at).getTime() : 0;
    const bt = b?.created_at ? new Date(b.created_at).getTime() : 0;
    if (bt !== at) return bt - at;
    return 0;
  });
}

export function filterOrders(
  orders,
  { searchQuery = '', statusFilter = 'ALL', paymentFilter = 'ALL', dateFrom = '', dateTo = '' } = {}
) {
  const normalizedQuery = typeof searchQuery === 'string' ? searchQuery.trim().toLowerCase() : '';

  const filtered = orders.filter((order) => {
    if (normalizedQuery) {
      const name = String(order?.customer_name || '').toLowerCase();
      const code = String(order?.order_code || '').toLowerCase();
      const whatsapp = String(order?.customer_whatsapp || '').toLowerCase();
      if (
        !name.includes(normalizedQuery) &&
        !code.includes(normalizedQuery) &&
        !whatsapp.includes(normalizedQuery)
      ) {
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

  return sortOrdersNewestFirst(filtered);
}

export default function OrdersPage({
  orders,
  useApi = orders === undefined && DEFAULT_USE_API,
  fetchOrders = fetchOrdersList,
  exportOrders = exportOrdersExcel,
}) {
  const staticOrders = useMemo(
    () => (Array.isArray(orders) ? orders : MOCK_ORDERS),
    [orders]
  );
  const [apiOrders, setApiOrders] = useState([]);
  const [apiMeta, setApiMeta] = useState({ page: 1, per_page: 20, total: 0 });
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(useApi);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    if (!useApi) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const result = await fetchOrders(
          {
            q: searchQuery.trim() || undefined,
            status: statusFilter !== 'ALL' ? statusFilter : undefined,
            payment_status: paymentFilter !== 'ALL' ? paymentFilter : undefined,
            fulfillment_date_from: dateFrom || undefined,
            fulfillment_date_to: dateTo || undefined,
            page,
            per_page: 20,
            sort: 'created_at:desc',
          },
          { signal: controller.signal }
        );
        if (!controller.signal.aborted) {
          setApiOrders(result.data);
          setApiMeta(result.meta);
        }
      } catch (err) {
        if (controller.signal.aborted || err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
          return;
        }
        setLoadError(
          err?.normalized?.message || 'Gagal memuat daftar pesanan dari server. Silakan coba lagi.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, searchQuery.trim() ? 250 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [useApi, fetchOrders, searchQuery, statusFilter, paymentFilter, dateFrom, dateTo, page]);

  const safeOrders = useApi ? apiOrders : staticOrders;

  const filteredOrders = useMemo(
    () =>
      useApi
        ? sortOrdersNewestFirst(apiOrders)
        : filterOrders(safeOrders, {
            searchQuery,
            statusFilter,
            paymentFilter,
            dateFrom,
            dateTo,
          }),
    [useApi, apiOrders, safeOrders, searchQuery, statusFilter, paymentFilter, dateFrom, dateTo]
  );

  // Same filters as the list request (without pagination) so the file matches what is shown.
  const exportFilters = useMemo(
    () => ({
      q: searchQuery.trim() || undefined,
      status: statusFilter !== 'ALL' ? statusFilter : undefined,
      payment_status: paymentFilter !== 'ALL' ? paymentFilter : undefined,
      fulfillment_date_from: dateFrom || undefined,
      fulfillment_date_to: dateTo || undefined,
      sort: 'created_at:desc',
    }),
    [searchQuery, statusFilter, paymentFilter, dateFrom, dateTo]
  );

  const hasSearch = searchQuery.trim().length > 0;
  const hasFilterControls =
    statusFilter !== 'ALL' || paymentFilter !== 'ALL' || Boolean(dateFrom) || Boolean(dateTo);
  const hasAnyCriteria = hasSearch || hasFilterControls;
  const totalCount = useApi ? apiMeta.total : safeOrders.length;
  const totalPages = useApi ? Math.max(1, Math.ceil(apiMeta.total / (apiMeta.per_page || 20))) : 1;

  const handleResetAll = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setPaymentFilter('ALL');
    setDateFrom('');
    setDateTo('');
    setPage(1);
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
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama pelanggan, kode pesanan, atau WhatsApp"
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

          <div className="flex flex-col-reverse sm:flex-row sm:items-start gap-2 shrink-0">
            <ExportOrdersButton filters={exportFilters} exportFn={exportOrders} />
            <Link
              to="/admin/orders/new"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] text-white text-[14px] font-bold shadow-2xs transition-colors shrink-0"
            >
              <Icon name="plus" size={18} />
              <span>Tambah Pesanan</span>
            </Link>
          </div>
        </div>

        <OrderFiltersBar
          statusFilter={statusFilter}
          onStatusChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          paymentFilter={paymentFilter}
          onPaymentChange={(val) => {
            setPaymentFilter(val);
            setPage(1);
          }}
          dateFrom={dateFrom}
          onDateFromChange={(val) => {
            setDateFrom(val);
            setPage(1);
          }}
          dateTo={dateTo}
          onDateToChange={(val) => {
            setDateTo(val);
            setPage(1);
          }}
          hasActiveFilters={hasAnyCriteria}
          onReset={handleResetAll}
        />

        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
            Semua Pesanan{' '}
            <span className="text-[13px] font-medium text-[#6F5A4A]">
              {useApi
                ? `(${totalCount} pesanan)`
                : hasAnyCriteria
                  ? `(${filteredOrders.length} dari ${safeOrders.length} pesanan)`
                  : `(${safeOrders.length} pesanan)`}
            </span>
          </h2>
        </div>

        {loadError && (
          <div
            role="alert"
            className="rounded-xl border border-[#F3B7B1] bg-[#FDE7E4] px-4 py-3 text-[13px] font-semibold text-[#8A1C13]"
          >
            {loadError}
          </div>
        )}

        {isLoading ? (
          <div
            role="status"
            className="rounded-2xl border border-[#EADCCB] bg-white p-8 text-center text-[14px] text-[#6F5A4A]"
          >
            Memuat daftar pesanan...
          </div>
        ) : !hasAnyCriteria && safeOrders.length === 0 ? (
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
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredOrders.map((order) => (
                <OrderCard key={order.id || order.order_code} order={order} />
              ))}
            </div>
            {useApi && totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 pt-2">
                <span className="text-[13px] text-[#6F5A4A]">
                  Halaman {page} dari {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="min-h-[40px] px-3.5 rounded-xl border border-[#EADCCB] bg-white hover:bg-[#FFF6EC] disabled:opacity-50 disabled:cursor-not-allowed text-[13px] font-bold text-[#2B1A10] cursor-pointer"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="min-h-[40px] px-3.5 rounded-xl border border-[#EADCCB] bg-white hover:bg-[#FFF6EC] disabled:opacity-50 disabled:cursor-not-allowed text-[13px] font-bold text-[#2B1A10] cursor-pointer"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminShell>
  );
}
