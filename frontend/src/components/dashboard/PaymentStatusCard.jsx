import React from 'react';
import { Icon } from '../icons/SumoyakiIcons';

const formatInt = (value) => (Number(value) || 0).toLocaleString('id-ID');

export default function PaymentStatusCard({ paymentSummary = {}, cancelledCount = 0 }) {
  const lunas = Math.max(0, Number(paymentSummary?.LUNAS) || 0);
  const belum = Math.max(0, Number(paymentSummary?.BELUM_DIBAYAR) || 0);
  const computedTotal = lunas + belum;
  const total =
    paymentSummary?.total_operational_orders !== undefined
      ? Math.max(0, Number(paymentSummary.total_operational_orders) || 0)
      : computedTotal;

  const lunasPct = total > 0 ? Math.round((lunas / total) * 100) : 0;
  const belumPct = total > 0 ? Math.round((belum / total) * 100) : 0;
  const safeCancelled = Math.max(0, Number(cancelledCount) || 0);

  return (
    <article
      aria-label="Kartu Status Pembayaran"
      className="rounded-2xl bg-[#AE3024] text-white p-6 space-y-4 xl:col-span-1 md:col-span-2 flex flex-col justify-between"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white">
            <Icon name="receipt" size={19} />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-[16px] font-semibold leading-snug text-white">
              Status Pembayaran
            </h2>
            <p className="text-[12px] text-[#FFE9D9]">Dipisahkan dari status pesanan</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-heading text-[40px] sm:text-[44px] font-semibold leading-none text-white tabular-nums">
            {formatInt(total)}
          </span>
          <span className="text-[12px] text-[#FFE9D9] leading-snug">
            total pesanan operasional
            <br />
            (termasuk {formatInt(safeCancelled)} Dibatalkan)
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Proporsi pesanan Lunas"
          aria-valuenow={lunasPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-3 w-full rounded-full bg-white/25 overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-white transition-all duration-300"
            style={{ width: `${lunasPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="rounded-xl bg-white/15 p-3.5 space-y-1">
          <p className="text-[13px] font-bold text-[#FFE9D9]">Lunas</p>
          <p className="font-heading text-[28px] font-semibold leading-tight text-white tabular-nums">
            {formatInt(lunas)}
          </p>
          <p className="text-[12px] text-[#FFE9D9]">{lunasPct}% dari total</p>
        </div>

        <div className="rounded-xl bg-white/15 p-3.5 space-y-1">
          <p className="text-[13px] font-bold text-[#FFE9D9]">Belum Dibayar</p>
          <p className="font-heading text-[28px] font-semibold leading-tight text-white tabular-nums">
            {formatInt(belum)}
          </p>
          <p className="text-[12px] text-[#FFE9D9]">{belumPct}% dari total</p>
        </div>
      </div>
    </article>
  );
}
