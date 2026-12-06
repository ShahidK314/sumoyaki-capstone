import React, { useMemo, useState } from 'react';
import AdminShell from '../components/layout/AdminShell';
import {
  DashboardFilterBar,
  DashboardSkeleton,
  DemandRecapCard,
  PaymentStatusCard,
  ProductPortionCard,
  WeeklyTrendCard,
} from '../components/dashboard/DashboardCards';
import { getMockDashboardData } from '../utils/mockDashboardService';

export default function DashboardPage({ initialData = null, isLoading = false }) {
  const [month, setMonth] = useState('ALL');
  const [year, setYear] = useState('2026');

  const dashboardData = useMemo(() => {
    if (initialData) {
      return initialData;
    }
    return getMockDashboardData({ month, year });
  }, [initialData, month, year]);

  const handleReset = () => {
    setMonth('ALL');
    setYear('2026');
  };

  const summary = dashboardData?.summary || {};
  const takoyakiSizes = Array.isArray(dashboardData?.takoyaki_sizes)
    ? dashboardData.takoyaki_sizes
    : [];
  const okonomiyaki = dashboardData?.okonomiyaki || {};

  return (
    <AdminShell title="Halo, Admin" subtitle="Ringkasan permintaan Sumoyaki">
      {isLoading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-4">
          <DashboardFilterBar
            month={month}
            year={year}
            onMonthChange={setMonth}
            onYearChange={setYear}
            onReset={handleReset}
          />

          <div
            data-testid="dashboard-bento-grid"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch"
          >
            {/* Row 1: Rekap Permintaan (2 cols) + Status Pembayaran (1 col) */}
            <DemandRecapCard
              totalOrders={summary.total_orders}
              byStatus={summary.by_status}
              products={dashboardData?.products}
              toppings={dashboardData?.toppings}
            />
            <PaymentStatusCard
              paymentSummary={summary.by_payment_status}
              cancelledCount={summary.by_status?.DIBATALKAN ?? 0}
            />

            {/* Row 2: Three Takoyaki portion size cards */}
            {takoyakiSizes.map((size) => (
              <ProductPortionCard
                key={size.key}
                title={size.title}
                piecesPerBox={size.pieces_per_box}
                categoryLabel="Takoyaki"
                portionLabel="Porsi dari Takoyaki"
                orderCount={size.order_count}
                boxQuantity={size.box_quantity}
                qtyPcs={size.qty_pcs}
                sharePct={size.share_pct}
                toppings={size.toppings}
              />
            ))}

            {/* Row 3: Weekly Trend (2 cols below Kecil & Sedang on desktop, last on mobile) + Okonomiyaki (1 col) */}
            <WeeklyTrendCard
              data={dashboardData?.weekly_trends}
              className="md:col-span-2 xl:col-span-2 order-last xl:order-none"
            />
            <ProductPortionCard
              title={okonomiyaki.title || 'Okonomiyaki'}
              piecesPerBox={okonomiyaki.pieces_per_box ?? 1}
              categoryLabel="Produk"
              portionLabel="Porsi Produk"
              orderCount={okonomiyaki.order_count}
              boxQuantity={okonomiyaki.box_quantity}
              qtyPcs={okonomiyaki.qty_pcs}
              sharePct={okonomiyaki.product_share_pct}
              toppings={okonomiyaki.toppings}
            />
          </div>
        </div>
      )}
    </AdminShell>
  );
}
