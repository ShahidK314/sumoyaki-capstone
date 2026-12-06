import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdminShell from '../components/layout/AdminShell';
import OrderStatusDetailSection from '../components/orders/OrderStatusDetailSection';
import { PaymentBadge, StatusBadge, ToppingChip } from '../components/orders/OrderCard';
import { Icon, ProductGlyph } from '../components/icons/SumoyakiIcons';
import { PAYMENT_STATUS, PRODUCTS, computeQtyPcs } from '../constants/orderDomain';
import { formatDateDisplayId } from '../utils/dateUtils';
import { MOCK_ORDERS, findMockOrderByCode } from '../utils/mockOrderService';

function buildDefaultHistory(order) {
  if (Array.isArray(order?.status_history) && order.status_history.length > 0) {
    return order.status_history;
  }
  const entries = [
    {
      title: 'Pesanan dibuat · status Diproses',
      subtitle: order.created_at ? new Date(order.created_at).toLocaleString('id-ID') : 'Tercatat di sistem',
      active: true,
    },
    {
      title: `Status pembayaran: ${(PAYMENT_STATUS[order.payment_status] || PAYMENT_STATUS.BELUM_DIBAYAR).label}`,
      subtitle: 'Diperbarui Admin',
      active: order.payment_status === 'LUNAS',
    },
  ];

  if (order.status === 'SELESAI') {
    entries.push({
      title: 'Pesanan selesai',
      subtitle: 'Status final',
      active: true,
    });
  } else if (order.status === 'DIBATALKAN') {
    entries.push({
      title: 'Pesanan dibatalkan',
      subtitle: 'Status final',
      active: true,
    });
  } else {
    entries.push({
      title: 'Menunggu diselesaikan',
      subtitle: 'Belum ada perubahan status akhir',
      active: false,
    });
  }

  return entries;
}

export default function OrderDetailPage({ orders = MOCK_ORDERS }) {
  const { orderCode } = useParams();
  const initialOrder = findMockOrderByCode(orderCode, orders);
  const [order, setOrder] = useState(initialOrder);

  useEffect(() => {
    setOrder(findMockOrderByCode(orderCode, orders));
  }, [orderCode, orders]);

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
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] text-[#F9CB4B] text-[14px] font-bold transition-colors"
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
  const totalBoxes = items.reduce((acc, item) => acc + Number(item.box_quantity || 0), 0);
  const totalPcs = items.reduce(
    (acc, item) => acc + (item.qty_pcs ?? computeQtyPcs(item.box_quantity, item.pieces_per_box)),
    0
  );
  const history = buildDefaultHistory(order);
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
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-xl border border-[#EADCCB] bg-white hover:bg-[#FFF8F0] text-[13px] font-bold text-[#2B1A10] transition-colors"
          >
            <Icon name="chevL" size={16} />
            <span>Kembali ke Daftar Pesanan</span>
          </Link>

          {isEditable ? (
            <Link
              to={`/admin/orders/${order.order_code}/edit`}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] text-[#F9CB4B] text-[14px] font-bold transition-colors"
            >
              <Icon name="edit" size={17} />
              <span>Ubah Pesanan</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#EADCCB] bg-[#F3ECE3] text-[#8C7B6C] text-[14px] font-bold cursor-not-allowed"
            >
              <Icon name="lock" size={16} />
              <span>Status Final · Tidak Dapat Diubah</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <section className="rounded-2xl border border-[#EADCCB] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[12px] font-bold tracking-wide text-[#6F5A4A]">
                    {order.order_code}
                  </p>
                  <h2 className="font-heading text-[24px] font-semibold text-[#2B1A10] leading-tight">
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
                        className="rounded-xl border border-[#EADCCB] bg-[#FFF8F0] p-4 space-y-3"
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

                        <div className="grid grid-cols-3 gap-2 pt-1">
                          <div>
                            <p className="text-[11px] text-[#6F5A4A]">Ukuran box</p>
                            <p className="text-[13px] font-bold text-[#2B1A10]">{sizeLabel}</p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#6F5A4A]">Jumlah box</p>
                            <p className="text-[13px] font-bold text-[#2B1A10]">
                              {item.box_quantity} box
                            </p>
                          </div>
                          <div>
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

            <OrderStatusDetailSection order={order} onOrderUpdated={setOrder} />
          </div>

          <div className="space-y-5">
            <section className="rounded-2xl border border-[#EADCCB] bg-white p-5 space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF6EC] border border-[#EADCCB] text-[#AE3024]">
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
                <div className="rounded-xl border border-[#EADCCB] bg-[#FFFDF9] p-3.5 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                    Catatan Pesanan
                  </p>
                  <p className="text-[13px] text-[#2B1A10]">{order.notes}</p>
                </div>
              )}

              <div className="h-px bg-[#EADCCB]" />

              <div className="space-y-3">
                <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                  Riwayat Status
                </h3>
                <ol className="space-y-3" aria-label="Riwayat status pesanan">
                  {history.map((entry, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span
                        className={`mt-1 h-3 w-3 rounded-full border-2 shrink-0 ${
                          entry.active
                            ? 'bg-[#AE3024] border-[#AE3024]'
                            : 'bg-white border-[#D6C3AE]'
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-[13px] font-bold text-[#2B1A10]">{entry.title}</p>
                        <p className="text-[12px] text-[#6F5A4A]">{entry.subtitle}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
