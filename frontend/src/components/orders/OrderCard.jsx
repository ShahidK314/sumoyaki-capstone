import React from 'react';
import { Link } from 'react-router-dom';
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PRODUCTS,
  TOPPING_OPTIONS,
  computeQtyPcs,
} from '../../constants/orderDomain';
import { formatDateDisplayId } from '../../utils/dateUtils';
import { Icon, ProductGlyph } from '../icons/SumoyakiIcons';

export function StatusBadge({ status }) {
  const meta = ORDER_STATUS[status] || ORDER_STATUS.DIPROSES;
  return (
    <span
      aria-label={`Status pesanan: ${meta.label}`}
      style={{ backgroundColor: meta.bgColor, color: meta.textColor }}
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold"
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

export function PaymentBadge({ paymentStatus }) {
  const meta = PAYMENT_STATUS[paymentStatus] || PAYMENT_STATUS.BELUM_DIBAYAR;
  return (
    <span
      aria-label={`Status pembayaran: ${meta.label}`}
      style={{ backgroundColor: meta.bgColor, color: meta.textColor }}
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold"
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

export function ToppingChip({ toppingOption }) {
  const meta = TOPPING_OPTIONS[toppingOption] || TOPPING_OPTIONS.OCTOPUS;
  return (
    <span
      style={{ backgroundColor: meta.bgColor, color: meta.textColor }}
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shrink-0"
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

export default function OrderCard({ order }) {
  const items = Array.isArray(order?.items) ? order.items : [];
  const totalBoxes = items.reduce((acc, item) => acc + Number(item.box_quantity || 0), 0);
  const totalPcs = items.reduce(
    (acc, item) => acc + (item.qty_pcs ?? computeQtyPcs(item.box_quantity, item.pieces_per_box)),
    0
  );
  const visibleItems = items.slice(0, 2);
  const extraCount = Math.max(0, items.length - 2);
  const isCancelled = order?.status === 'DIBATALKAN';

  return (
    <article
      data-testid={`order-card-${order.order_code}`}
      className={`rounded-2xl border p-4 flex flex-col gap-3 transition-colors ${
        isCancelled
          ? 'bg-[#FAF6F0] border-[#E5D7C6] opacity-90'
          : 'bg-white border-[#EADCCB] hover:border-[#D6C3AE]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-bold tracking-wide text-[#6F5A4A]">
          {order.order_code}
        </span>
        <StatusBadge status={order.status} />
      </div>

      <h3 className="font-heading text-[18px] font-semibold text-[#2B1A10] leading-snug">
        {order.customer_name}
      </h3>

      <div className="space-y-2">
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
                <p className="text-[13px] font-bold text-[#2B1A10] truncate">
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

      <div className="h-px bg-[#EADCCB]" />

      <div className="flex items-center justify-between gap-2 text-[12px]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#6F5A4A]">
          <Icon name="cal" size={15} />
          <span>{formatDateDisplayId(order.fulfillment_date) || order.fulfillment_date}</span>
        </span>
        <span className="font-bold text-[#2B1A10]">
          {totalBoxes} box · {totalPcs} pcs
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <span className="text-[12px] text-[#6F5A4A]">Pembayaran</span>
        <PaymentBadge paymentStatus={order.payment_status} />
      </div>

      {isCancelled && (
        <p className="rounded-lg border border-[#E5D7C6] bg-[#F3ECE3] px-2.5 py-1.5 text-[11px] font-semibold text-[#5B4A3C]">
          Dikecualikan dari metrik permintaan
        </p>
      )}

      <div className="mt-1 grid grid-cols-2 gap-2">
        <Link
          to={`/admin/orders/${order.order_code}`}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-[#EADCCB] bg-[#FFF8F0] hover:bg-[#FFF1E0] text-[13px] font-bold text-[#2B1A10] transition-colors"
        >
          <span>Lihat Detail</span>
        </Link>
        <Link
          to={`/admin/orders/${order.order_code}/status`}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-[#EADCCB] bg-white hover:bg-[#FFF8F0] text-[13px] font-bold text-[#AE3024] transition-colors"
        >
          <span>Kelola Status</span>
        </Link>
      </div>
    </article>
  );
}
