import apiClient from './apiClient';

const TOPPING_LABELS = {
  OCTOPUS: 'Octopus',
  KEJU: 'Keju',
  CAMPUR: 'Campur',
};

const PRODUCT_LABELS = {
  TAKOYAKI: 'Takoyaki',
  OKONOMIYAKI: 'Okonomiyaki',
};

export function buildAnalyticsParams({ month = 'ALL', year = '2026' } = {}) {
  const params = {};
  if (month && month !== 'ALL') {
    const parsedMonth = Number(month);
    params.month = Number.isFinite(parsedMonth) ? parsedMonth : month;
  }
  if (year) {
    const parsedYear = Number(year);
    params.year = Number.isFinite(parsedYear) ? parsedYear : year;
  }
  return params;
}

export async function getDashboardSummary(filters) {
  const response = await apiClient.get('/dashboard/summary', {
    params: buildAnalyticsParams(filters),
  });
  return response.data;
}

export async function getAnalyticsToppings(filters) {
  const response = await apiClient.get('/analytics/toppings', {
    params: buildAnalyticsParams(filters),
  });
  return response.data;
}

export async function getAnalyticsProducts(filters) {
  const response = await apiClient.get('/analytics/products', {
    params: buildAnalyticsParams(filters),
  });
  return response.data;
}

export async function getAnalyticsTrends(filters) {
  const response = await apiClient.get('/analytics/trends', {
    params: buildAnalyticsParams(filters),
  });
  return response.data;
}

function mapToppingsArrayToRecord(list = []) {
  const record = { OCTOPUS: 0, KEJU: 0, CAMPUR: 0 };
  for (const item of list) {
    if (item?.topping_option && item.topping_option in record) {
      record[item.topping_option] = Number(item.count) || 0;
    }
  }
  return record;
}

export function mapAnalyticsResponsesToDashboard({
  summaryRes,
  toppingsRes,
  productsRes,
  trendsRes,
  filters = { month: 'ALL', year: '2026' },
}) {
  const summaryData = summaryRes?.data || {};
  const byStatusMap = { DIPROSES: 0, SELESAI: 0, DIBATALKAN: 0 };
  for (const row of summaryData.by_status || []) {
    if (row?.status && row.status in byStatusMap) {
      byStatusMap[row.status] = Number(row.count) || 0;
    }
  }

  let lunas = 0;
  let belumDibayar = 0;
  for (const row of summaryData.by_payment_status || []) {
    if (row?.payment_status === 'LUNAS') lunas = Number(row.count) || 0;
    if (row?.payment_status === 'BELUM_DIBAYAR') belumDibayar = Number(row.count) || 0;
  }

  const toppingsList = (toppingsRes?.data?.toppings || []).map((t) => ({
    topping_option: t.topping_option,
    label: TOPPING_LABELS[t.topping_option] || t.topping_option,
    order_count: Number(t.topping_frequency) || 0,
    box_count: Number(t.topping_box_count) || 0,
    share_pct: Number(t.share_pct) || 0,
  }));

  const productsList = (productsRes?.data?.products || []).map((p) => ({
    product_type: p.product_type,
    label: PRODUCT_LABELS[p.product_type] || p.product_type,
    order_count: Number(p.order_count) || 0,
    box_quantity: Number(p.box_quantity) || 0,
    qty_pcs: Number(p.qty_pcs) || 0,
    product_share_pct: Number(p.product_share_pct) || 0,
  }));

  const takoyakiSizes = (productsRes?.data?.takoyaki_portions || []).map((portion) => ({
    key: String(portion.label || '').toUpperCase(),
    title: portion.label,
    pieces_per_box: Number(portion.pieces_per_box) || 0,
    order_count: Number(portion.order_count) || 0,
    box_quantity: Number(portion.box_quantity) || 0,
    qty_pcs: Number(portion.qty_pcs) || 0,
    share_pct: Number(portion.takoyaki_share_pct) || 0,
    toppings: mapToppingsArrayToRecord(portion.toppings),
  }));

  const okoRaw = productsRes?.data?.okonomiyaki || {};
  const okonomiyaki = {
    title: okoRaw.label || 'Okonomiyaki',
    pieces_per_box: okoRaw.pieces_per_box ?? 1,
    order_count: Number(okoRaw.order_count) || 0,
    box_quantity: Number(okoRaw.box_quantity) || 0,
    qty_pcs: Number(okoRaw.qty_pcs) || 0,
    product_share_pct: Number(okoRaw.product_share_pct) || 0,
    toppings: mapToppingsArrayToRecord(okoRaw.toppings),
  };

  const isEmpty = Boolean(summaryRes?.meta?.empty);

  return {
    meta: {
      filters: summaryRes?.meta?.filters || filters,
      empty: isEmpty,
      excluded_status: [summaryRes?.meta?.excluded_status || 'DIBATALKAN'],
    },
    summary: {
      total_orders: Number(summaryData.total_orders) || 0,
      by_status: byStatusMap,
      by_payment_status: {
        total_operational_orders: lunas + belumDibayar,
        LUNAS: lunas,
        BELUM_DIBAYAR: belumDibayar,
      },
    },
    products: productsList,
    toppings: toppingsList,
    takoyaki_sizes: takoyakiSizes,
    okonomiyaki,
    weekly_trends: trendsRes?.data?.points || [],
  };
}

export async function fetchDashboardAnalytics(filters = { month: 'ALL', year: '2026' }) {
  const [summaryRes, toppingsRes, productsRes, trendsRes] = await Promise.all([
    getDashboardSummary(filters),
    getAnalyticsToppings(filters),
    getAnalyticsProducts(filters),
    getAnalyticsTrends(filters),
  ]);

  return mapAnalyticsResponsesToDashboard({
    summaryRes,
    toppingsRes,
    productsRes,
    trendsRes,
    filters,
  });
}
