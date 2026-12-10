import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdminShell from '../components/layout/AdminShell';
import OrderStatusDetailSection from '../components/orders/OrderStatusDetailSection';
import { PaymentBadge, StatusBadge, ToppingChip } from '../components/orders/OrderCard';
import { Icon, ProductGlyph } from '../components/icons/SumoyakiIcons';
import { ORDER_STATUS, PRODUCTS, computeOrderTotals, computeQtyPcs } from '../constants/orderDomain';
import { formatDateDisplayId } from '../utils/dateUtils';
import {
  MOCK_ORDERS,
  buildInitialStatusHistory,
  findMockOrderByCode,
} from '../utils/mockOrderService';
import {
  fetchOrderDetail,
  patchOrderPaymentStatus,
  patchOrderStatus,
} from '../api/ordersApi';

const DEFAULT_USE_API = import.meta.env.MODE !== 'test';

function formatHistoryTimestamp(isoString) {
  if (!isoString) return 'Tercatat di sistem';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Tercatat di sistem';
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getStatusLabel(statusCode) {
  return ORDER_STATUS[statusCode]?.label || statusCode;
}

export default function OrderDetailPage({
  orders,
  useApi = orders === undefined && DEFAULT_USE_API,
  fetchOrder = fetchOrderDetail,
}) {
  const { orderCode } = useParams();
  const staticOrders = Array.isArray(orders) ? orders : MOCK_ORDERS;
  const initialOrder = useApi ? null : findMockOrderByCode(orderCode, staticOrders);
  const [order, setOrder] = useState(initialOrder);
  const [isLoading, setIsLoading] = useState(useApi);

  useEffect(() => {
    if (!useApi) {
      setOrder(findMockOrderByCode(orderCode, staticOrders));
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setIsLoading(true);
    fetchOrder(orderCode, { signal: controller.signal })
      .then((fetched) => {
        if (!controller.signal.aborted) {
          setOrder(fetched);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
          return;
        }
        setOrder(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [orderCode, useApi, fetchOrder, staticOrders]);

  if (isLoading) {
    return (
      <AdminShell
        title="Detail Pesanan"
        subtitle="Memuat rincian pesanan..."
      >
        <div
          role="status"
          className="rounded-2xl border border-[#EADCCB] bg-white p-8 text-center text-[14px] text-[#6F5A4A]"
        >
          Memuat detail pesanan...
        </div>
      </AdminShell>
    );
  }

  if (!order) {
    return (
      <AdminShell
        title="Detail Pesanan"
        subtitle="Rincian pesanan tidak ditemukan."
      >
        <div
          role="status"
          className="rounded-2xl border border-[#EADCCB] bg-white p-8 text-center space-y-3"
        >
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF6EC] border border-[#EADCCB] text-[#AE3024]">
            <Icon name="alert" size={24} />
          </div>
          <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
            Pesanan tidak ditemukan
          </h2>
          <p className="text-[14px] text-[#6F5A4A]">
            Kode pesanan <span className="font-bold">{orderCode}</span> tidak tersedia dalam daftar pesanan.
          </p>
          <div className="pt-1">
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] text-white text-[14px] font-bold transition-colors"
            >
              <Icon name="chevL" size={16} />
              <span>Kembali ke Daftar Pesanan</span>
            </Link>
          </div>
        </div>
      </AdminShell>
    );
  }

  const items = Array.isArray(order.items) ? order.items : [];
  const { totalBoxes, totalPcs } = computeOrderTotals(items);
  const history = buildInitialStatusHistory(order);
  const isEditable = order.status === 'DIPROSES';

  return (
    <AdminShell
      title={`Detail Pesanan · ${order.order_code}`}
      subtitle="Periksa rincian produk, ukuran box, pilihan topping, jadwal pemenuhan, dan riwayat status."
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl border border-[#EADCCB] bg-white hover:bg-[#FFF6EC] shadow-2xs text-[13px] font-bold text-[#2B1A10] transition-colors"
          >
            <Icon name="chevL" size={16} />
            <span>Kembali ke Daftar Pesanan</span>
          </Link>

          {isEditable ? (
            <Link
              to={`/admin/orders/${order.order_code}/edit`}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] shadow-2xs text-white text-[14px] font-bold transition-colors"
            >
              <Icon name="edit" size={17} />
              <span>Ubah Pesanan</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#EADCCB] bg-[#EFE8DF] text-[#5B4A3C] text-[14px] font-bold cursor-not-allowed"
            >
              <Icon name="lock" size={16} />
              <span>Status Final · Tidak Dapat Diubah</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 min-w-0 space-y-5">
            <section className="rounded-2xl border border-[#EADCCB] bg-white shadow-2xs p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="font-mono text-[12px] font-bold tracking-wide text-[#6F5A4A] break-all sm:break-normal">
                    {order.order_code}
                  </p>
                  <h2 className="font-heading text-[24px] font-semibold text-[#2B1A10] leading-tight break-words">
                    {order.customer_name}
                  </h2>
                  <p className="inline-flex items-center gap-1.5 text-[14px] text-[#6F5A4A]">
                    <Icon name="wa" size={16} />
                    <span>{order.customer_whatsapp}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={order.status} />
                  <PaymentBadge paymentStatus={order.payment_status} />
                </div>
              </div>

              <div className="h-px bg-[#EADCCB]" />

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                    Item Pesanan
                  </h3>
                  <span className="text-[13px] font-bold text-[#2B1A10]">
                    {totalBoxes} box · {totalPcs} pcs
                  </span>
                </div>

                <div className="space-y-3">
                  {items.map((item, idx) => {
                    const productLabel = PRODUCTS[item.product_type]?.label || item.product_type;
                    const sizeLabel =
                      item.product_type === 'TAKOYAKI'
                        ? `Box isi ${item.pieces_per_box} pcs`
                        : '1 pcs / box';
                    const pcs =
                      item.qty_pcs ?? computeQtyPcs(item.box_quantity, item.pieces_per_box);

                    return (
                      <div
                        key={item.id || `${order.order_code}-detail-item-${idx}`}
                        data-testid={`detail-item-${idx}`}
                        className="rounded-xl border border-[#EADCCB] bg-[#FFF6EC] p-4 space-y-3"
                      >
                        <div className="flex items-center gap-3">
                          <ProductGlyph productType={item.product_type} size={36} />
                          <div className="flex-1 min-w-0">
                            <p className="font-heading text-[15px] font-bold text-[#2B1A10]">
                              {productLabel}
                            </p>
                            <p className="text-[12px] text-[#6F5A4A]">Item {idx + 1}</p>
                          </div>
                          <ToppingChip toppingOption={item.topping_option} />
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1 tabular-nums">
                          <div className="min-w-0">
                            <p className="text-[11px] text-[#6F5A4A]">Ukuran box</p>
                            <p className="text-[13px] font-bold text-[#2B1A10] break-words">{sizeLabel}</p>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-[#6F5A4A]">Jumlah box</p>
                            <p className="text-[13px] font-bold text-[#2B1A10]">
                              {item.box_quantity} box
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-[#6F5A4A]">Total pcs</p>
                            <p className="text-[13px] font-bold text-[#2B1A10]">{pcs} pcs</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <OrderStatusDetailSection
              order={order}
              onOrderUpdated={setOrder}
              onPersistStatus={
                useApi
                  ? async (targetOrder, nextStatus, notes) => {
                      await patchOrderStatus(targetOrder.id || targetOrder.order_code, {
                        status: nextStatus,
                        notes,
                      });
                      const refreshed = await fetchOrder(targetOrder.id || targetOrder.order_code);
                      return refreshed || { ...targetOrder, status: nextStatus };
                    }
                  : undefined
              }
              onPersistPaymentStatus={
                useApi
                  ? async (targetOrder, nextPaymentStatus) => {
                      await patchOrderPaymentStatus(targetOrder.id || targetOrder.order_code, {
                        payment_status: nextPaymentStatus,
                      });
                      const refreshed = await fetchOrder(targetOrder.id || targetOrder.order_code);
                      return refreshed || { ...targetOrder, payment_status: nextPaymentStatus };
                    }
                  : undefined
              }
            />
          </div>

          <div className="space-y-5">
            <section className="rounded-2xl border border-[#EADCCB] bg-white shadow-2xs p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFE9D9] text-[#AE3024]">
                  <Icon name="cal" size={20} />
                </span>
                <div>
                  <p className="text-[12px] text-[#6F5A4A]">Tanggal pemenuhan</p>
                  <p className="text-[15px] font-bold text-[#2B1A10]">
                    {formatDateDisplayId(order.fulfillment_date) || order.fulfillment_date}
                  </p>
                </div>
              </div>

              {order.notes && (
                <div className="rounded-xl border border-[#EADCCB] bg-[#FFF6EC] p-3.5 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]">
                    Catatan Pesanan
                  </p>
                  <p className="text-[13px] text-[#2B1A10]">{order.notes}</p>
                </div>
              )}

              <div className="h-px bg-[#EADCCB]" />

              <div className="space-y-3">
                <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                  Riwayat Perubahan Status
                </h3>
                <ol className="space-y-3" aria-label="Riwayat status pesanan">
                  {history.map((entry, idx) => {
                    const transitionTitle = entry.previous_status
                      ? `${getStatusLabel(entry.previous_status)} → ${getStatusLabel(entry.new_status)}`
                      : `Dibuat · ${getStatusLabel(entry.new_status)}`;
                    const timestampText = formatHistoryTimestamp(entry.changed_at);

                    return (
                      <li
                        key={entry.id || idx}
                        data-testid={`status-history-item-${idx}`}
                        className="flex items-start gap-3"
                      >
                        <span
                          className="mt-1 h-3 w-3 rounded-full border-2 shrink-0 bg-[#AE3024] border-[#AE3024]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-[13px] font-bold text-[#2B1A10]">
                            {transitionTitle}
                          </p>
                          <p className="text-[12px] text-[#6F5A4A]">
                            {timestampText}
                            {entry.changed_by ? ` · ${entry.changed_by}` : ''}
                          </p>
                          {entry.reason && (
                            <p className="text-[12px] text-[#5B4A3C]">{entry.reason}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
