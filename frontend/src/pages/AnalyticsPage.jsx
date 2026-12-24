import React from 'react';
import AdminShell from '../components/layout/AdminShell';
import {
  DashboardFilterBar,
  DashboardSkeleton,
  OkonomiyakiCard,
  PackagingRecommendationCard,
  ProductPortionCard,
  ToppingRecommendationCard,
  WeeklyTrendCard,
} from '../components/dashboard/DashboardCards';
import { DashboardEmptyState, DashboardErrorState } from '../components/dashboard/DashboardStates';
import { useDashboardAnalytics } from '../hooks/useDashboardAnalytics';

export default function AnalyticsPage(props) {
  const {
    month,
    year,
    dashboardData,
    effectiveLoading,
    effectiveError,
    handleMonthChange,
    handleYearChange,
    handleReset,
    handleEffectiveRetry,
    isEmpty,
  } = useDashboardAnalytics(props);

  const summary = dashboardData?.summary || {};
  const takoyakiSizes = Array.isArray(dashboardData?.takoyaki_sizes)
    ? dashboardData.takoyaki_sizes
    : [];
  const okonomiyaki = dashboardData?.okonomiyaki || {};

  return (
    <AdminShell
      title="Analisis Permintaan"
      subtitle="Distribusi ukuran box, rincian topping, dan tren mingguan Sumoyaki"
    >
      {effectiveLoading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-4">
          <DashboardFilterBar
            month={month}
            year={year}
            onMonthChange={handleMonthChange}
            onYearChange={handleYearChange}
            onReset={handleReset}
          />

          {effectiveError ? (
            <DashboardErrorState error={effectiveError} onRetry={handleEffectiveRetry} />
          ) : isEmpty ? (
            <DashboardEmptyState onReset={handleReset} />
          ) : (
            <div
              data-testid="analytics-bento-grid"
              data-active-period={`${month}-${year}`}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch"
            >
              {/* Row 1: Full-width Weekly Trend with Summary Metrics */}
              <WeeklyTrendCard
                data={dashboardData?.weekly_trends}
                showSummaryMetrics
                className="md:col-span-2 xl:col-span-3"
              />

              {/* Row 2: Three Takoyaki portion size breakdown cards */}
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

              {/* Row 3: Okonomiyaki (1 col) + Proporsi Topping & Rekomendasi Stok (2 cols) */}
              <OkonomiyakiCard data={okonomiyaki} />
              <ToppingRecommendationCard
                toppings={dashboardData?.toppings}
                totalOrders={summary.total_orders}
                className="md:col-span-2 xl:col-span-2"
              />

              {/* Row 4: Rekomendasi Stok Kardus & Kemasan (full 3 cols) */}
              <PackagingRecommendationCard
                takoyakiSizes={takoyakiSizes}
                okonomiyaki={okonomiyaki}
                weeklyTrends={dashboardData?.weekly_trends}
                className="md:col-span-2 xl:col-span-3"
              />
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
