import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AdminShell from '../components/layout/AdminShell';
import {
  DashboardFilterBar,
  DashboardSkeleton,
  DemandRecapCard,
  OkonomiyakiCard,
  PaymentStatusCard,
  ProductPortionCard,
  WeeklyTrendCard,
} from '../components/dashboard/DashboardCards';
import { DashboardEmptyState, DashboardErrorState } from '../components/dashboard/DashboardStates';
import { fetchDashboardAnalytics } from '../api/dashboardApi';
import { getMockDashboardData } from '../utils/mockDashboardService';

const DEFAULT_USE_API = import.meta.env.MODE !== 'test';

export default function DashboardPage({
  initialData = null,
  isLoading = false,
  error = null,
  onRetry = null,
  onFilterChange = null,
  useApi = DEFAULT_USE_API,
}) {
  const shouldFetchFromApi = Boolean(useApi) && !initialData && !error;
  const [month, setMonth] = useState('ALL');
  const [year, setYear] = useState('2026');
  const [apiData, setApiData] = useState(null);
  const [apiLoading, setApiLoading] = useState(shouldFetchFromApi);
  const [apiError, setApiError] = useState(null);

  const loadAnalytics = useCallback(
    async (activeFilters, isCancelled = () => false) => {
      if (!shouldFetchFromApi) return;
      setApiLoading(true);
      setApiError(null);
      try {
        const result = await fetchDashboardAnalytics(activeFilters);
        if (isCancelled()) return;
        setApiData(result);
      } catch (err) {
        if (isCancelled()) return;
        setApiError(
          err?.normalized || {
            status: err?.response?.status || null,
            code: err?.response?.data?.error?.code || err?.code || 'ANALYTICS_UNAVAILABLE',
            message:
              err?.response?.data?.error?.message ||
              err?.message ||
              'Layanan analisis tidak tersedia.',
          }
        );
      } finally {
        if (!isCancelled()) {
          setApiLoading(false);
        }
      }
    },
    [shouldFetchFromApi]
  );

  useEffect(() => {
    if (!shouldFetchFromApi) return undefined;
    let cancelled = false;
    loadAnalytics({ month, year }, () => cancelled);
    return () => {
      cancelled = true;
    };
  }, [shouldFetchFromApi, loadAnalytics, month, year]);

  const dashboardData = useMemo(() => {
    if (initialData) {
      return initialData;
    }
    if (shouldFetchFromApi) {
      return apiData;
    }
    return getMockDashboardData({ month, year });
  }, [initialData, shouldFetchFromApi, apiData, month, year]);

  const handleMonthChange = (nextMonth) => {
    setMonth(nextMonth);
    onFilterChange?.({ month: nextMonth, year });
  };

  const handleYearChange = (nextYear) => {
    setYear(nextYear);
    onFilterChange?.({ month, year: nextYear });
  };

  const handleReset = () => {
    setMonth('ALL');
    setYear('2026');
    onFilterChange?.({ month: 'ALL', year: '2026' });
  };

  const summary = dashboardData?.summary || {};
  const takoyakiSizes = Array.isArray(dashboardData?.takoyaki_sizes)
    ? dashboardData.takoyaki_sizes
    : [];
  const okonomiyaki = dashboardData?.okonomiyaki || {};

  const effectiveLoading = isLoading || apiLoading;
  const effectiveError = error || apiError;
  const handleEffectiveRetry = onRetry || (() => loadAnalytics({ month, year }));
  const isEmpty = Boolean(dashboardData?.meta?.empty);

  return (
    <AdminShell title="Halo, Admin" subtitle="Ringkasan permintaan Sumoyaki">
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
              <OkonomiyakiCard data={okonomiyaki} />
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
