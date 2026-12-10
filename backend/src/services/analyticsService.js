import { isDatabaseUnavailableError } from './orderService.js';

export class AnalyticsUnavailableError extends Error {
  constructor(message = 'Sumber analisis sementara tidak tersedia. Silakan coba lagi.') {
    super(message);
    this.name = 'AnalyticsUnavailableError';
    this.statusCode = 502;
    this.code = 'ANALYTICS_UNAVAILABLE';
    this.exposeMessage = true;
  }
}

const DEFAULT_ANALYTICS_CACHE_TTL_MS = 30_000;
let analyticsCacheByDb = new WeakMap();

export function invalidateAnalyticsCache() {
  analyticsCacheByDb = new WeakMap();
}

function getAnalyticsCacheTtlMs() {
  if (process.env.NODE_ENV === 'test') {
    return 0;
  }
  return DEFAULT_ANALYTICS_CACHE_TTL_MS;
}

function getDbCacheMap(db) {
  if (!db || (typeof db !== 'object' && typeof db !== 'function')) {
    return null;
  }
  let map = analyticsCacheByDb.get(db);
  if (!map) {
    map = new Map();
    analyticsCacheByDb.set(db, map);
  }
  return map;
}

async function withAnalyticsCache(db, cacheKey, computeFn) {
  const ttlMs = getAnalyticsCacheTtlMs();
  const cacheMap = ttlMs > 0 ? getDbCacheMap(db) : null;
  const now = Date.now();
  if (cacheMap) {
    const cached = cacheMap.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }
  }
  const value = await computeFn();
  if (cacheMap) {
    cacheMap.set(cacheKey, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }
  return value;
}

function isTransientConnectionError(err) {
  if (!err) return false;
  if (isDatabaseUnavailableError(err)) return true;
  const msg = String(err.message || '').toLowerCase();
  return (
    err.code === 'ECONNRESET' ||
    err.code === '57P01' ||
    msg.includes('connection terminated') ||
    msg.includes('socket hang up')
  );
}

const TOPPING_ORDER = ['OCTOPUS', 'KEJU', 'CAMPUR'];
const TAKOYAKI_PORTIONS = [
  { label: 'Kecil', pieces_per_box: 5 },
  { label: 'Sedang', pieces_per_box: 10 },
  { label: 'Besar', pieces_per_box: 15 },
];
const MONTHS_ID_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function normalizeFilters(query = {}) {
  const month = query.month !== undefined && query.month !== null && query.month !== ''
    ? Number(query.month)
    : null;
  const year = query.year !== undefined && query.year !== null && query.year !== ''
    ? Number(query.year)
    : null;
  return { month, year };
}

function buildDateRangeWhere({ month, year }) {
  if (year !== null && month !== null) {
    const start = new Date(Date.UTC(year, month - 1, 1));
    const end = new Date(Date.UTC(year, month, 1));
    return { fulfillment_date: { gte: start, lt: end } };
  }
  if (year !== null) {
    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year + 1, 0, 1));
    return { fulfillment_date: { gte: start, lt: end } };
  }
  return {};
}

function matchesMonthFilter(dateValue, month) {
  if (month === null) return true;
  const dt = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(dt.getTime())) return false;
  return dt.getUTCMonth() + 1 === month;
}

function buildMeta({ filters, empty, metric_definitions }) {
  const meta = {
    filters,
    generated_at: new Date().toISOString(),
    empty,
    excluded_status: 'DIBATALKAN',
    metric_definitions,
  };
  if (empty) {
    meta.message = 'Belum ada data pesanan aktif yang cocok dengan filter periode ini.';
  }
  return meta;
}

async function fetchOrders(db, { filters, excludeCancelled, includeItems = false }) {
  if (!db || !db.order || typeof db.order.findMany !== 'function') {
    throw new AnalyticsUnavailableError();
  }

  const where = {
    ...buildDateRangeWhere(filters),
    ...(excludeCancelled ? { status: { not: 'DIBATALKAN' } } : {}),
  };

  const runQuery = () =>
    db.order.findMany({
      where,
      ...(includeItems ? { include: { items: true } } : {}),
    });

  try {
    let rows;
    try {
      rows = await runQuery();
    } catch (firstErr) {
      if (!isTransientConnectionError(firstErr)) {
        throw firstErr;
      }
      rows = await runQuery();
    }

    const filtered = filters.month !== null && filters.year === null
      ? rows.filter((r) => matchesMonthFilter(r.fulfillment_date, filters.month))
      : rows;

    // Defense-in-depth: ensure source-level exclusion holds even with minimal test mocks
    return excludeCancelled
      ? filtered.filter((r) => r.status !== 'DIBATALKAN')
      : filtered;
  } catch (err) {
    if (isDatabaseUnavailableError(err)) {
      throw new AnalyticsUnavailableError();
    }
    throw new AnalyticsUnavailableError();
  }
}

function countByTopping(items = []) {
  const counts = { OCTOPUS: 0, KEJU: 0, CAMPUR: 0 };
  for (const item of items) {
    if (Object.hasOwn(counts, item.topping_option)) {
      counts[item.topping_option] += 1;
    }
  }
  return TOPPING_ORDER.map((topping_option) => ({
    topping_option,
    count: counts[topping_option],
  }));
}

function toSharePct(part, total) {
  if (!total || total <= 0) return 0;
  return Math.round((part / total) * 100);
}

/**
 * API-16 — GET /api/v1/dashboard/summary
 * total_orders excludes DIBATALKAN; by_payment_status includes DIBATALKAN (Q-36).
 */
export async function getDashboardSummary(db, query = {}) {
  const filters = normalizeFilters(query);
  const cacheKey = `summary:${filters.year ?? 'ALL'}:${filters.month ?? 'ALL'}`;
  return withAnalyticsCache(db, cacheKey, async () => {
    const allOrders = await fetchOrders(db, { filters, excludeCancelled: false });

    const statusCounts = { DIPROSES: 0, SELESAI: 0, DIBATALKAN: 0 };
    const paymentCounts = { BELUM_DIBAYAR: 0, LUNAS: 0 };

    for (const order of allOrders) {
      if (Object.hasOwn(statusCounts, order.status)) {
        statusCounts[order.status] += 1;
      }
      if (Object.hasOwn(paymentCounts, order.payment_status)) {
        paymentCounts[order.payment_status] += 1;
      }
    }

    const totalOrders = statusCounts.DIPROSES + statusCounts.SELESAI;
    const empty = allOrders.length === 0;

    return {
      data: {
        total_orders: totalOrders,
        by_status: [
          { status: 'DIPROSES', count: statusCounts.DIPROSES },
          { status: 'SELESAI', count: statusCounts.SELESAI },
          { status: 'DIBATALKAN', count: statusCounts.DIBATALKAN },
        ],
        by_payment_status: [
          { payment_status: 'BELUM_DIBAYAR', count: paymentCounts.BELUM_DIBAYAR },
          { payment_status: 'LUNAS', count: paymentCounts.LUNAS },
        ],
      },
      meta: buildMeta({
        filters,
        empty,
        metric_definitions: {
          total_orders:
            'jumlah pesanan aktif (DIPROSES + SELESAI) setelah filter, TIDAK termasuk pesanan DIBATALKAN',
          by_status:
            'jumlah pesanan per status; baris DIBATALKAN hanya informasi operasional dan tidak masuk total_orders maupun metrik permintaan',
          by_payment_status:
            'jumlah pesanan operasional per status pembayaran (BELUM_DIBAYAR/LUNAS); pesanan DIBATALKAN tetap dihitung sesuai Q-36',
        },
      }),
    };
  });
}

/**
 * API-17 — GET /api/v1/analytics/toppings
 * Excludes DIBATALKAN orders at query source.
 */
export async function getToppingAnalytics(db, query = {}) {
  const filters = normalizeFilters(query);
  const cacheKey = `toppings:${filters.year ?? 'ALL'}:${filters.month ?? 'ALL'}`;
  return withAnalyticsCache(db, cacheKey, async () => {
    const activeOrders = await fetchOrders(db, {
      filters,
      excludeCancelled: true,
      includeItems: true,
    });

    const stats = {
      OCTOPUS: { frequency: 0, box_count: 0 },
      KEJU: { frequency: 0, box_count: 0 },
      CAMPUR: { frequency: 0, box_count: 0 },
    };

    for (const order of activeOrders) {
      for (const item of order.items || []) {
        if (Object.hasOwn(stats, item.topping_option)) {
          stats[item.topping_option].frequency += 1;
          stats[item.topping_option].box_count += Number(item.box_quantity) || 0;
        }
      }
    }

    const totalFrequency = TOPPING_ORDER.reduce((sum, k) => sum + stats[k].frequency, 0);
    const empty = totalFrequency === 0;

    return {
      data: {
        toppings: TOPPING_ORDER.map((topping_option) => ({
          topping_option,
          topping_frequency: stats[topping_option].frequency,
          topping_box_count: stats[topping_option].box_count,
          share_pct: toSharePct(stats[topping_option].frequency, totalFrequency),
        })),
      },
      meta: buildMeta({
        filters,
        empty,
        metric_definitions: {
          topping_frequency:
            'jumlah kemunculan pilihan topping pada item pesanan aktif (status != DIBATALKAN) yang lolos filter',
          topping_box_count:
            'jumlah box pada baris item aktif dengan pilihan topping tersebut, bukan jumlah komponen topping',
          share_pct: 'persentase porsi pilihan topping terhadap total kemunculan topping aktif',
        },
      }),
    };
  });
}

/**
 * API-18 — GET /api/v1/analytics/products
 * Excludes DIBATALKAN orders at query source.
 */
export async function getProductAnalytics(db, query = {}) {
  const filters = normalizeFilters(query);
  const cacheKey = `products:${filters.year ?? 'ALL'}:${filters.month ?? 'ALL'}`;
  return withAnalyticsCache(db, cacheKey, async () => {
    const activeOrders = await fetchOrders(db, {
      filters,
      excludeCancelled: true,
      includeItems: true,
    });

    const productStats = {
      TAKOYAKI: { orderIds: new Set(), box_quantity: 0, qty_pcs: 0 },
      OKONOMIYAKI: { orderIds: new Set(), box_quantity: 0, qty_pcs: 0, items: [] },
    };

    const portionStats = new Map(
      TAKOYAKI_PORTIONS.map((p) => [
        p.pieces_per_box,
        { ...p, orderIds: new Set(), box_quantity: 0, qty_pcs: 0, items: [] },
      ])
    );

    const accumulateBucket = (bucket, orderId, boxQty, qtyPcs, item) => {
      bucket.orderIds.add(orderId);
      bucket.box_quantity += boxQty;
      bucket.qty_pcs += qtyPcs;
      if (bucket.items) bucket.items.push(item);
    };

    for (const order of activeOrders) {
      for (const item of order.items || []) {
        const boxQty = Number(item.box_quantity) || 0;
        const pcsPerBox = Number(item.pieces_per_box) || 0;
        const qtyPcs = boxQty * pcsPerBox;

        if (item.product_type === 'TAKOYAKI') {
          accumulateBucket(productStats.TAKOYAKI, order.id, boxQty, qtyPcs);
          const portion = portionStats.get(pcsPerBox);
          if (portion) {
            accumulateBucket(portion, order.id, boxQty, qtyPcs, item);
          }
        } else if (item.product_type === 'OKONOMIYAKI') {
          accumulateBucket(productStats.OKONOMIYAKI, order.id, boxQty, qtyPcs, item);
        }
      }
    }

    const takoOrderCount = productStats.TAKOYAKI.orderIds.size;
    const okonoOrderCount = productStats.OKONOMIYAKI.orderIds.size;
    const totalProductOrders = takoOrderCount + okonoOrderCount;
    const empty = totalProductOrders === 0;

    return {
      data: {
        products: [
          {
            product_type: 'TAKOYAKI',
            order_count: takoOrderCount,
            box_quantity: productStats.TAKOYAKI.box_quantity,
            qty_pcs: productStats.TAKOYAKI.qty_pcs,
            product_share_pct: toSharePct(takoOrderCount, totalProductOrders),
          },
          {
            product_type: 'OKONOMIYAKI',
            order_count: okonoOrderCount,
            box_quantity: productStats.OKONOMIYAKI.box_quantity,
            qty_pcs: productStats.OKONOMIYAKI.qty_pcs,
            product_share_pct: toSharePct(okonoOrderCount, totalProductOrders),
          },
        ],
        takoyaki_portions: TAKOYAKI_PORTIONS.map((def) => {
          const p = portionStats.get(def.pieces_per_box);
          const orderCount = p.orderIds.size;
          return {
            label: p.label,
            pieces_per_box: p.pieces_per_box,
            order_count: orderCount,
            box_quantity: p.box_quantity,
            qty_pcs: p.qty_pcs,
            takoyaki_share_pct: toSharePct(orderCount, takoOrderCount),
            toppings: countByTopping(p.items),
          };
        }),
        okonomiyaki: {
          label: 'Okonomiyaki',
          pieces_per_box: 1,
          order_count: okonoOrderCount,
          box_quantity: productStats.OKONOMIYAKI.box_quantity,
          qty_pcs: productStats.OKONOMIYAKI.qty_pcs,
          product_share_pct: toSharePct(okonoOrderCount, totalProductOrders),
          toppings: countByTopping(productStats.OKONOMIYAKI.items),
        },
      },
      meta: buildMeta({
        filters,
        empty,
        metric_definitions: {
          order_count: 'jumlah pesanan aktif (status != DIBATALKAN) yang memuat produk/ukuran porsi tersebut',
          box_quantity: 'jumlah box tercatat dari order_items aktif',
          qty_pcs: 'nilai turunan box_quantity * pieces_per_box',
          takoyaki_share_pct: 'persentase porsi ukuran box terhadap total pesanan Takoyaki aktif',
          product_share_pct: 'persentase porsi produk terhadap total pesanan produk aktif',
        },
      }),
    };
  });
}

function getMondayUtc(dateValue) {
  const dt = dateValue instanceof Date ? new Date(dateValue.getTime()) : new Date(dateValue);
  const utc = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
  const day = utc.getUTCDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  utc.setUTCDate(utc.getUTCDate() + diffToMonday);
  return utc;
}

function formatWeekRange(mondayUtc) {
  const sundayUtc = new Date(mondayUtc.getTime());
  sundayUtc.setUTCDate(sundayUtc.getUTCDate() + 6);

  const startDay = mondayUtc.getUTCDate();
  const startMonth = MONTHS_ID_SHORT[mondayUtc.getUTCMonth()];
  const endDay = sundayUtc.getUTCDate();
  const endMonth = MONTHS_ID_SHORT[sundayUtc.getUTCMonth()];
  const endYear = sundayUtc.getUTCFullYear();

  if (mondayUtc.getUTCMonth() === sundayUtc.getUTCMonth() && mondayUtc.getUTCFullYear() === endYear) {
    return `${startDay}–${endDay} ${endMonth} ${endYear}`;
  }
  return `${startDay} ${startMonth}–${endDay} ${endMonth} ${endYear}`;
}

/**
 * API-19 — GET /api/v1/analytics/trends
 * Weekly active order counts; excludes DIBATALKAN orders at query source.
 */
export async function getTrendAnalytics(db, query = {}) {
  const filters = normalizeFilters(query);
  const cacheKey = `trends:${filters.year ?? 'ALL'}:${filters.month ?? 'ALL'}`;
  return withAnalyticsCache(db, cacheKey, async () => {
    const activeOrders = await fetchOrders(db, {
      filters,
      excludeCancelled: true,
      includeItems: false,
    });

    const weekMap = new Map();
    for (const order of activeOrders) {
      if (!order.fulfillment_date) continue;
      const monday = getMondayUtc(order.fulfillment_date);
      if (Number.isNaN(monday.getTime())) continue;
      const key = monday.toISOString().slice(0, 10);
      if (!weekMap.has(key)) {
        weekMap.set(key, {
          monday,
          orderIds: new Set(),
        });
      }
      weekMap.get(key).orderIds.add(order.id);
    }

    const sortedWeeks = [...weekMap.entries()].sort(([a], [b]) => a.localeCompare(b));
    const points = sortedWeeks.map(([, entry], idx) => ({
      week_label: `Mgg ${idx + 1}`,
      date_range: formatWeekRange(entry.monday),
      order_count: entry.orderIds.size,
    }));

    return {
      data: {
        granularity: 'week',
        points,
      },
      meta: buildMeta({
        filters,
        empty: points.length === 0,
        metric_definitions: {
          order_count:
            'jumlah pesanan unik aktif (status != DIBATALKAN) per minggu setelah filter month/year',
        },
      }),
    };
  });
}
