import React from 'react';
import { ORDER_STATUS, PAYMENT_STATUS, computeQtyPcs } from '../../constants/orderDomain';

export function computeOrderSummary(orders = []) {
  const summary = {
    total: orders.length,
    DIPROSES: 0,
    SELESAI: 0,
    DIBATALKAN: 0,
    BELUM_DIBAYAR: 0,
    LUNAS: 0,
    activeBoxes: 0,
    activePcs: 0,
  };

  for (const order of orders) {
    if (order?.status && Object.prototype.hasOwnProperty.call(summary, order.status)) {
      summary[order.status] += 1;
    }
    if (order?.payment_status && Object.prototype.hasOwnProperty.call(summary, order.payment_status)) {
      summary[order.payment_status] += 1;
    }
    if (order?.status !== 'DIBATALKAN' && Array.isArray(order?.items)) {
      for (const item of order.items) {
        const boxes = Number(item.box_quantity || 0);
        const pcs = item.qty_pcs ?? computeQtyPcs(item.box_quantity, item.pieces_per_box);
        summary.activeBoxes += boxes;
        summary.activePcs += pcs;
      }
    }
  }

  return summary;
}

export default function OrderSummaryBar({ orders = [] }) {
  const summary = computeOrderSummary(orders);
  const statusCards = [ORDER_STATUS.DIPROSES, ORDER_STATUS.SELESAI, ORDER_STATUS.DIBATALKAN];

  return (
    <section aria-label="Ringkasan pesanan dan status" className="space-y-3">
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {statusCards.map((st) => (
          <div
            key={st.value}
            data-testid={`summary-card-${st.value}`}
            className="min-w-0 rounded-2xl border border-[#EADCCB] bg-white shadow-2xs p-3.5 sm:p-4 space-y-1.5"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span
                style={{ backgroundColor: st.dotColor }}
                className="h-2.5 w-2.5 rounded-full shrink-0"
                aria-hidden="true"
              />
              <span className="text-[12px] sm:text-[13px] font-bold text-[#6F5A4A] truncate">
                {st.label}
              </span>
            </div>
            <p className="font-heading text-[24px] sm:text-[28px] font-semibold text-[#2B1A10] leading-none tabular-nums">
              {summary[st.value]}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EADCCB] bg-[#FFF6EC] px-3.5 py-2.5 text-[12px] sm:text-[13px]">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#2B1A10]">
            <span
              style={{ backgroundColor: PAYMENT_STATUS.BELUM_DIBAYAR.dotColor }}
              className="h-2 w-2 rounded-full"
              aria-hidden="true"
            />
            <span>Belum Dibayar:</span>
            <strong data-testid="summary-unpaid-count" className="tabular-nums">{summary.BELUM_DIBAYAR}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#2B1A10]">
            <span
              style={{ backgroundColor: PAYMENT_STATUS.LUNAS.dotColor }}
              className="h-2 w-2 rounded-full"
              aria-hidden="true"
            />
            <span>Lunas:</span>
            <strong data-testid="summary-paid-count" className="tabular-nums">{summary.LUNAS}</strong>
          </span>
        </div>

        <span className="font-semibold text-[#6F5A4A] tabular-nums" data-testid="summary-active-volume">
          Pesanan aktif: <strong className="text-[#2B1A10]">{summary.activeBoxes} box</strong> ·{' '}
          <strong className="text-[#2B1A10]">{summary.activePcs} pcs</strong>
        </span>
      </div>
    </section>
  );
}
