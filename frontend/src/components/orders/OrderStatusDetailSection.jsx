import React from 'react';
import { ORDER_STATUS, PAYMENT_STATUS } from '../../constants/orderDomain';
import { PaymentBadge, StatusBadge } from './OrderCard';
import { Icon } from '../icons/SumoyakiIcons';

const STATUS_DESCRIPTIONS = {
  DIPROSES: 'Pesanan aktif diproses. Dapat ditandai Selesai atau Dibatalkan.',
  SELESAI: 'Status final. Pesanan sudah tuntas dan tidak dapat diubah lagi.',
  DIBATALKAN: 'Status final. Pesanan dikecualikan dari metrik permintaan.',
};

const SOURCE_LABELS = {
  MANUAL: 'Input Manual Admin',
  AI_CHAT: 'Input Cepat Chat AI',
};

export default function OrderStatusDetailSection({ order }) {
  if (!order) return null;

  const statusMeta = ORDER_STATUS[order.status] || ORDER_STATUS.DIPROSES;
  const paymentMeta = PAYMENT_STATUS[order.payment_status] || PAYMENT_STATUS.BELUM_DIBAYAR;
  const isTerminal = order.status === 'SELESAI' || order.status === 'DIBATALKAN';
  const sourceLabel = SOURCE_LABELS[order.source] || 'Input Manual Admin';

  return (
    <section
      aria-labelledby="status-detail-heading"
      data-testid="order-status-detail-section"
      className="rounded-2xl border border-[#EADCCB] bg-white p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF6EC] border border-[#EADCCB] text-[#AE3024]">
            <Icon name="receipt" size={18} />
          </span>
          <div>
            <h3
              id="status-detail-heading"
              className="font-heading text-[16px] font-semibold text-[#2B1A10]"
            >
              Detail Status Pesanan
            </h3>
            <p className="text-[12px] text-[#6F5A4A]">
              Posisi pengerjaan dan status pembayaran dikelola secara terpisah.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center rounded-full border border-[#EADCCB] bg-[#FFF8F0] px-2.5 py-1 text-[11px] font-bold text-[#6F5A4A]">
          {sourceLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          data-testid="status-summary-card"
          className="rounded-xl border border-[#EADCCB] bg-[#FFF8F0] p-4 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
              Status Pesanan
            </span>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-[12px] text-[#6F5A4A] leading-relaxed">
            {STATUS_DESCRIPTIONS[order.status] || STATUS_DESCRIPTIONS.DIPROSES}
          </p>
          {isTerminal && (
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8C7B6C]">
              <Icon name="lock" size={13} />
              <span>Status terminal · tidak dapat diubah</span>
            </p>
          )}
        </div>

        <div
          data-testid="payment-summary-card"
          className="rounded-xl border border-[#EADCCB] bg-[#FFF8F0] p-4 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
              Status Pembayaran
            </span>
            <PaymentBadge paymentStatus={order.payment_status} />
          </div>
          <p className="text-[12px] text-[#6F5A4A] leading-relaxed">
            {order.payment_status === 'LUNAS'
              ? 'Pembayaran sudah diterima dan tercatat lunas.'
              : 'Menunggu konfirmasi pelunasan dari pelanggan.'}
          </p>
        </div>
      </div>
    </section>
  );
}
