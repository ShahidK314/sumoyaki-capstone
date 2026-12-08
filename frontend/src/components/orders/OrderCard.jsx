import React from 'react';
import { Link } from 'react-router-dom';
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PRODUCTS,
  computeOrderTotals,
  computeQtyPcs,
} from '../../constants/orderDomain';
import { formatDateDisplayId } from '../../utils/dateUtils';
import { Icon, ProductGlyph } from '../icons/SumoyakiIcons';
import { ToppingChip } from './ToppingOptionSelector';

export { ToppingChip };

function DomainStatusBadge({ meta, ariaLabel }) {
  return (
    <span
      aria-label={ariaLabel}
      style={{ backgroundColor: meta.bgColor, color: meta.textColor }}
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold shrink-0"
    >
      <span
        style={{ backgroundColor: meta.dotColor }}
        className="h-2 w-2 rounded-full shrink-0"
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  );
}

export function StatusBadge({ status }) {
  const meta = ORDER_STATUS[status] || ORDER_STATUS.DIPROSES;
  return <DomainStatusBadge meta={meta} ariaLabel={`Status pesanan: ${meta.label}`} />;
}

export function PaymentBadge({ paymentStatus }) {
  const meta = PAYMENT_STATUS[paymentStatus] || PAYMENT_STATUS.BELUM_DIBAYAR;
  return <DomainStatusBadge meta={meta} ariaLabel={`Status pembayaran: ${meta.label}`} />;
}

export default function OrderCard({ order }) {
  const items = Array.isArray(order?.items) ? order.items : [];
  const { totalBoxes, totalPcs } = computeOrderTotals(items);
  const visibleItems = items.slice(0, 2);
  const extraCount = Math.max(0, items.length - 2);
  const isCancelled = order?.status === 'DIBATALKAN';

  return (
    <article
      data-testid={`order-card-${order.order_code}`}
      className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-all ${
        isCancelled
          ? 'bg-[#FAF6F0] border-[#E5D7C6]'
          : 'bg-white border-[#EADCCB] shadow-2xs hover:border-[#D8C5B0] hover:shadow-sm'
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[12px] font-bold tracking-wide text-[#6F5A4A]">
            {order.order_code}
          </span>
          <StatusBadge status={order.status} />
        </div>

        <h3 className="font-heading text-[18px] font-semibold text-[#2B1A10] leading-snug break-words">
          {order.customer_name}
        </h3>

        <div className="space-y-2.5">
          {visibleItems.map((item, idx) => {
            const productLabel = PRODUCTS[item.product_type]?.label || item.product_type;
            const pcs = item.qty_pcs ?? computeQtyPcs(item.box_quantity, item.pieces_per_box);
            const boxText =
              item.product_type === 'TAKOYAKI'
                ? `${item.pieces_per_box} pcs × ${item.box_quantity} box`
                : `${item.box_quantity} box`;

            return (
              <div
                key={item.id || `${order.order_code}-item-${idx}`}
                className="flex items-center gap-2.5"
              >
                <ProductGlyph productType={item.product_type} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] sm:text-[14px] font-bold text-[#2B1A10] truncate">
                    {productLabel} · {boxText}
                  </p>
                  <p className="text-[12px] text-[#6F5A4A]">{pcs} pcs</p>
                </div>
                <ToppingChip toppingOption={item.topping_option} />
              </div>
            );
          })}

          {extraCount > 0 && (
            <p className="text-[12px] font-semibold text-[#6F5A4A]">
              +{extraCount} item lain
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3 pt-1">
        <div className="h-px bg-[#EADCCB]" />

        <div className="flex items-center justify-between gap-2 text-[12px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#6F5A4A]">
            <Icon name="cal" size={15} />
            <span>{formatDateDisplayId(order.fulfillment_date) || order.fulfillment_date}</span>
          </span>
          <span className="font-bold text-[#2B1A10] tabular-nums">
            {totalBoxes} box · {totalPcs} pcs
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] text-[#6F5A4A]">Pembayaran</span>
          <PaymentBadge paymentStatus={order.payment_status} />
        </div>

        {isCancelled && (
          <p className="rounded-xl border border-[#E5D7C6] bg-[#EFE8DF] px-3 py-1.5 text-[11px] font-semibold text-[#5B4A3C] inline-flex items-center gap-1.5 w-full">
            <Icon name="lock" size={13} className="shrink-0" />
            <span>Dikecualikan dari metrik permintaan</span>
          </p>
        )}

        <div className="grid grid-cols-2 gap-2.5 pt-0.5">
          <Link
            to={`/admin/orders/${order.order_code}`}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-[#EADCCB] bg-[#FFF6EC] hover:bg-[#FFE9D9] hover:border-[#D8C5B0] text-[13px] font-bold text-[#2B1A10] transition-colors"
          >
            <span>Lihat Detail</span>
          </Link>
          <Link
            to={`/admin/orders/${order.order_code}/status`}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-[#EADCCB] bg-white hover:bg-[#FFF6EC] hover:border-[#D8C5B0] text-[13px] font-bold text-[#AE3024] transition-colors"
          >
            <span>Kelola Status</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
