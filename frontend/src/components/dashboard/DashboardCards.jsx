import React from 'react';
import { TOPPING_OPTIONS } from '../../constants/orderDomain';
import DashboardFilterBar from './DashboardFilterBar';
import OrderStatusSummary from './OrderStatusSummary';
import PaymentStatusCard from './PaymentStatusCard';
import WeeklyTrendCard from './WeeklyTrendCard';
import ProductPortionCard, { CardHeader, MetricProgressBar } from './ProductPortionCard';
import OkonomiyakiCard from './OkonomiyakiCard';
import ProductionQuickActionsCard from './ProductionQuickActionsCard';
import ToppingRecommendationCard from './ToppingRecommendationCard';
import PackagingRecommendationCard from './PackagingRecommendationCard';

export {
  DashboardFilterBar,
  PaymentStatusCard,
  WeeklyTrendCard,
  ProductPortionCard,
  OkonomiyakiCard,
  ProductionQuickActionsCard,
  ToppingRecommendationCard,
  PackagingRecommendationCard,
};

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
      className="rounded-2xl bg-white border border-[#EADCCB] shadow-2xs p-5 sm:p-6 space-y-5 xl:col-span-2 md:col-span-2"
    >
      <CardHeader
        title="Rekap Permintaan"
        subtitle="Total pesanan berdasarkan produk dan topping"
        icon="orders"
      />

      <OrderStatusSummary totalOrders={safeTotal} byStatus={byStatus} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3.5">
          <h3 className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]">Produk</h3>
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
          <h3 className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]">Topping</h3>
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
