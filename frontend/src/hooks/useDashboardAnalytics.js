import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchDashboardAnalytics } from '../api/dashboardApi';
import { getMockDashboardData } from '../utils/mockDashboardService';

const DEFAULT_USE_API = import.meta.env.MODE !== 'test';

export function useDashboardAnalytics({
  initialData = null,
  isLoading = false,
  error = null,
  onRetry = null,
  onFilterChange = null,
  useApi = DEFAULT_USE_API,
} = {}) {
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
    if (initialData) return initialData;
    if (shouldFetchFromApi) return apiData;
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

  return {
    month,
    year,
    dashboardData,
    effectiveLoading: isLoading || apiLoading,
    effectiveError: error || apiError,
    handleMonthChange,
    handleYearChange,
    handleReset,
    handleEffectiveRetry: onRetry || (() => loadAnalytics({ month, year })),
    isEmpty: Boolean(dashboardData?.meta?.empty),
  };
}
