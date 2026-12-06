import React from 'react';
import { ORDER_STATUS } from '../../constants/orderDomain';

const formatInt = (value) => (Number(value) || 0).toLocaleString('id-ID');

export default function OrderStatusSummary({ totalOrders = 0, byStatus = {} }) {
  const diproses = Number(byStatus?.DIPROSES) || 0;
  const selesai = Number(byStatus?.SELESAI) || 0;
  const dibatalkan = Number(byStatus?.DIBATALKAN) || 0;
  const activeTotal = Number(totalOrders) || diproses + selesai;

  return (
    <div
      aria-label="Ringkasan Pesanan per Status"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3">
        <span className="font-heading text-[40px] sm:text-[44px] font-semibold leading-none text-[#2B1A10] tabular-nums">
          {formatInt(activeTotal)}
        </span>
        <span className="text-[12px] text-[#6F5A4A] leading-snug">
          pesanan aktif
          <br />
          (Diproses + Selesai)
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold tabular-nums"
          style={{
            backgroundColor: ORDER_STATUS.DIPROSES.bgColor,
            color: ORDER_STATUS.DIPROSES.textColor,
          }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: ORDER_STATUS.DIPROSES.dotColor }}
            aria-hidden="true"
          />
          {ORDER_STATUS.DIPROSES.label}: {formatInt(diproses)}
        </span>

        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold tabular-nums"
          style={{
            backgroundColor: ORDER_STATUS.SELESAI.bgColor,
            color: ORDER_STATUS.SELESAI.textColor,
          }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: ORDER_STATUS.SELESAI.dotColor }}
            aria-hidden="true"
          />
          {ORDER_STATUS.SELESAI.label}: {formatInt(selesai)}
        </span>

        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold tabular-nums"
          style={{
            backgroundColor: ORDER_STATUS.DIBATALKAN.bgColor,
            color: ORDER_STATUS.DIBATALKAN.textColor,
          }}
          title="Pesanan Dibatalkan tidak dihitung dalam total pesanan aktif"
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: ORDER_STATUS.DIBATALKAN.dotColor }}
            aria-hidden="true"
          />
          {ORDER_STATUS.DIBATALKAN.label}: {formatInt(dibatalkan)} (dikecualikan)
        </span>
      </div>
    </div>
  );
}
