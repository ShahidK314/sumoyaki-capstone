import React from 'react';
import AdminShell from '../components/layout/AdminShell';
import {
  DashboardFilterBar,
  DashboardSkeleton,
  DemandRecapCard,
  PaymentStatusCard,
  ProductionQuickActionsCard,
} from '../components/dashboard/DashboardCards';
import { DashboardEmptyState, DashboardErrorState } from '../components/dashboard/DashboardStates';
import { useDashboardAnalytics } from '../hooks/useDashboardAnalytics';

export default function DashboardPage(props) {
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
    <AdminShell title="Halo, Admin" subtitle="Ringkasan operasional & status pesanan Sumoyaki">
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
              data-testid="dashboard-bento-grid"
              data-active-period={`${month}-${year}`}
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

              {/* Row 2: Ringkasan Produksi & Pintasan Cepat (full 3 cols) */}
              <ProductionQuickActionsCard
                takoyakiSizes={takoyakiSizes}
                okonomiyaki={okonomiyaki}
                toppings={dashboardData?.toppings}
                totalOrders={summary.total_orders}
                weeklyTrends={dashboardData?.weekly_trends}
              />
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
