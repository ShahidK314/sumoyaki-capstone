import React from 'react';
import { Icon } from '../icons/SumoyakiIcons';
import { TOPPING_OPTIONS } from '../../constants/orderDomain';
import OrderStatusSummary from './OrderStatusSummary';
import PaymentStatusCard from './PaymentStatusCard';
import WeeklyTrendCard from './WeeklyTrendCard';
import ProductPortionCard, { CardHeader, MetricProgressBar } from './ProductPortionCard';
import OkonomiyakiCard from './OkonomiyakiCard';

export { PaymentStatusCard, WeeklyTrendCard, ProductPortionCard, OkonomiyakiCard };
import {
  DASHBOARD_MONTH_OPTIONS,
  DASHBOARD_YEAR_OPTIONS,
} from '../../utils/mockDashboardService';

export function DashboardFilterBar({ month, year, onMonthChange, onYearChange, onReset }) {
  return (
    <section
      aria-label="Filter Dashboard"
      className="flex flex-col lg:flex-row lg:items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <label className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl bg-white border border-[#EADCCB] text-[13px] text-[#6F5A4A]">
          <Icon name="cal" size={16} className="text-[#6F5A4A]" />
          <span>Bulan:</span>
          <select
            aria-label="Filter Bulan"
            value={month}
            onChange={(e) => onMonthChange(e.target.value)}
            className="bg-transparent font-bold text-[#2B1A10] text-[14px] focus:outline-none cursor-pointer pr-1"
          >
            {DASHBOARD_MONTH_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl bg-white border border-[#EADCCB] text-[13px] text-[#6F5A4A]">
          <span>Tahun:</span>
          <select
            aria-label="Filter Tahun"
            value={year}
            onChange={(e) => onYearChange(e.target.value)}
            className="bg-transparent font-bold text-[#2B1A10] text-[14px] focus:outline-none cursor-pointer pr-1"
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
          className="min-h-[44px] px-4 rounded-xl border border-[#EADCCB] bg-white text-[14px] font-semibold text-[#2B1A10] hover:bg-[#FFF6EC] transition-colors cursor-pointer"
        >
          Reset
        </button>
      </div>

      <p className="inline-flex items-center gap-2 text-[12px] text-[#6F5A4A]">
        <Icon name="info" size={16} className="text-[#6F5A4A]" />
        <span>Pesanan Dibatalkan tidak dihitung dalam metrik permintaan.</span>
      </p>
    </section>
  );
}

export function DemandRecapCard({ totalOrders, byStatus = {}, products = [], toppings = [] }) {
  const safeTotal = Number(totalOrders) || 0;
  const toppingList = [
    { key: 'OCTOPUS', token: TOPPING_OPTIONS.OCTOPUS },
    { key: 'KEJU', token: TOPPING_OPTIONS.KEJU },
    { key: 'CAMPUR', token: TOPPING_OPTIONS.CAMPUR },
  ].map(({ key, token }) => {
    const found = toppings.find((t) => t.topping_option === key);
    return {
      key,
      label: token.label,
      value: found?.order_count ?? 0,
      color: token.dotColor,
      badgeBg: token.bgColor,
      badgeText: token.textColor,
    };
  });

  const tako = products.find((p) => p.product_type === 'TAKOYAKI')?.order_count ?? 0;
  const oko = products.find((p) => p.product_type === 'OKONOMIYAKI')?.order_count ?? 0;

  return (
    <article
      aria-label="Kartu Rekap Permintaan"
      className="rounded-2xl bg-white border border-[#EADCCB] p-6 space-y-5 xl:col-span-2 md:col-span-2"
    >
      <CardHeader
        title="Rekap Permintaan"
        subtitle="Total pesanan berdasarkan produk dan topping"
        icon="orders"
      />

      <OrderStatusSummary totalOrders={safeTotal} byStatus={byStatus} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3.5">
          <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#6F5A4A]">Produk</h3>
          <MetricProgressBar
            label="Takoyaki"
            value={tako}
            max={safeTotal}
            color="#AE3024"
            totalForPct={safeTotal}
          />
          <MetricProgressBar
            label="Okonomiyaki"
            value={oko}
            max={safeTotal}
            color="#F4B63F"
            totalForPct={safeTotal}
          />
        </div>

        <div className="space-y-3.5">
          <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#6F5A4A]">Topping</h3>
          {toppingList.map((item) => (
            <MetricProgressBar
              key={item.key}
              label={item.label}
              value={item.value}
              max={safeTotal}
              color={item.color}
              badgeBg={item.badgeBg}
              badgeText={item.badgeText}
              totalForPct={safeTotal}
            />
          ))}
        </div>
      </div>
    </article>
  );
}

// PaymentStatusCard is imported and re-exported from ./PaymentStatusCard.jsx

// ProductPortionCard and OkonomiyakiCard are imported and re-exported from ./ProductPortionCard.jsx and ./OkonomiyakiCard.jsx

// WeeklyTrendCard is imported and re-exported from ./WeeklyTrendCard.jsx

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat ringkasan dashboard"
      className="space-y-4 animate-pulse"
    >
      <div className="h-11 w-full max-w-lg rounded-xl bg-[#EFE8DF]" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="h-72 rounded-2xl bg-[#EFE8DF] md:col-span-2 xl:col-span-2" />
        <div className="h-72 rounded-2xl bg-[#EFE8DF] md:col-span-2 xl:col-span-1" />
        <div className="h-64 rounded-2xl bg-[#EFE8DF]" />
        <div className="h-64 rounded-2xl bg-[#EFE8DF]" />
        <div className="h-64 rounded-2xl bg-[#EFE8DF]" />
        <div className="h-72 rounded-2xl bg-[#EFE8DF] md:col-span-2 xl:col-span-2" />
        <div className="h-72 rounded-2xl bg-[#EFE8DF]" />
      </div>
    </div>
  );
}
