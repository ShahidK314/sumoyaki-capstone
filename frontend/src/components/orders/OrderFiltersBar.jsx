import React from 'react';
import { ORDER_STATUS, PAYMENT_STATUS } from '../../constants/orderDomain';
import { Icon } from '../icons/SumoyakiIcons';

export default function OrderFiltersBar({
  statusFilter,
  onStatusChange,
  paymentFilter,
  onPaymentChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  hasActiveFilters,
  onReset,
}) {
  return (
    <section
      aria-label="Filter pesanan"
      className="rounded-2xl border border-[#EADCCB] bg-white shadow-2xs p-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-bold text-[#6F5A4A]">Status Pesanan</span>
          <select
            aria-label="Filter status pesanan"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#EADCCB] bg-white px-3 text-[13px] font-semibold text-[#2B1A10] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AE3024]/30 focus-visible:border-[#AE3024]"
          >
            <option value="ALL">Semua status</option>
            <option value={ORDER_STATUS.DIPROSES.value}>{ORDER_STATUS.DIPROSES.label}</option>
            <option value={ORDER_STATUS.SELESAI.value}>{ORDER_STATUS.SELESAI.label}</option>
            <option value={ORDER_STATUS.DIBATALKAN.value}>{ORDER_STATUS.DIBATALKAN.label}</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-bold text-[#6F5A4A]">Status Pembayaran</span>
          <select
            aria-label="Filter status pembayaran"
            value={paymentFilter}
            onChange={(e) => onPaymentChange(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#EADCCB] bg-white px-3 text-[13px] font-semibold text-[#2B1A10] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AE3024]/30 focus-visible:border-[#AE3024]"
          >
            <option value="ALL">Semua pembayaran</option>
            <option value={PAYMENT_STATUS.BELUM_DIBAYAR.value}>
              {PAYMENT_STATUS.BELUM_DIBAYAR.label}
            </option>
            <option value={PAYMENT_STATUS.LUNAS.value}>{PAYMENT_STATUS.LUNAS.label}</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-bold text-[#6F5A4A]">Dari Tanggal</span>
          <input
            type="date"
            aria-label="Filter dari tanggal pengantaran"
            value={dateFrom}
            onChange={(e) => onDateFromChange(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#EADCCB] bg-white px-3 text-[13px] font-semibold text-[#2B1A10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AE3024]/30 focus-visible:border-[#AE3024]"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-bold text-[#6F5A4A]">Sampai Tanggal</span>
          <input
            type="date"
            aria-label="Filter sampai tanggal pengantaran"
            value={dateTo}
            onChange={(e) => onDateToChange(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#EADCCB] bg-white px-3 text-[13px] font-semibold text-[#2B1A10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AE3024]/30 focus-visible:border-[#AE3024]"
          />
        </label>
      </div>

      {hasActiveFilters && (
        <div className="mt-3 pt-3 border-t border-[#EADCCB] flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[#EADCCB] bg-[#FFF6EC] hover:bg-[#FFE9D9] hover:border-[#D8C5B0] text-[13px] font-bold text-[#8F241A] transition-colors cursor-pointer"
          >
            <Icon name="x" size={14} />
            <span>Reset Filter</span>
          </button>
        </div>
      )}
    </section>
  );
}
