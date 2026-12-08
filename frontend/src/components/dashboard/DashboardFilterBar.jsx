import React from 'react';
import { Icon } from '../icons/SumoyakiIcons';
import {
  DASHBOARD_MONTH_OPTIONS,
  DASHBOARD_YEAR_OPTIONS,
} from '../../utils/mockDashboardService';

export default function DashboardFilterBar({
  month = 'ALL',
  year = '2026',
  onMonthChange,
  onYearChange,
  onReset,
}) {
  return (
    <section
      aria-label="Filter Dashboard"
      className="flex flex-col lg:flex-row lg:items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        <label className="inline-flex items-center gap-2 min-h-[44px] flex-1 sm:flex-none px-3 rounded-xl bg-white border border-[#EADCCB] shadow-2xs text-[13px] text-[#6F5A4A] focus-within:ring-2 focus-within:ring-[#AE3024]/25 focus-within:border-[#AE3024]">
          <Icon name="cal" size={16} className="text-[#6F5A4A] shrink-0" />
          <span className="shrink-0">Bulan:</span>
          <select
            aria-label="Filter Bulan"
            value={month}
            onChange={(e) => onMonthChange?.(e.target.value)}
            className="min-w-0 flex-1 bg-transparent font-bold text-[#2B1A10] text-[14px] focus:outline-none cursor-pointer pr-1"
          >
            {DASHBOARD_MONTH_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl bg-white border border-[#EADCCB] shadow-2xs text-[13px] text-[#6F5A4A] focus-within:ring-2 focus-within:ring-[#AE3024]/25 focus-within:border-[#AE3024]">
          <span className="shrink-0">Tahun:</span>
          <select
            aria-label="Filter Tahun"
            value={year}
            onChange={(e) => onYearChange?.(e.target.value)}
            className="min-w-0 bg-transparent font-bold text-[#2B1A10] text-[14px] focus:outline-none cursor-pointer pr-1"
          >
            {DASHBOARD_YEAR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={onReset}
          className="min-h-[44px] px-4 rounded-xl border border-[#EADCCB] bg-white shadow-2xs text-[13px] sm:text-[14px] font-bold text-[#8F241A] hover:bg-[#FFF6EC] hover:border-[#D8C5B0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AE3024]/40 transition-colors cursor-pointer shrink-0"
        >
          Reset
        </button>
      </div>

      <p className="inline-flex items-center gap-2 text-[12px] text-[#6F5A4A]">
        <Icon name="info" size={16} className="text-[#6F5A4A] shrink-0" />
        <span>Pesanan Dibatalkan tidak dihitung dalam metrik permintaan.</span>
      </p>
    </section>
  );
}
