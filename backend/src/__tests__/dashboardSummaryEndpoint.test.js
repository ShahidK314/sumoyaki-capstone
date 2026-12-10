import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { invalidateAnalyticsCache } from '../services/analyticsService.js';

function createSummaryMockDb(orders = []) {
  return {
    order: {
      findMany: async ({ where = {} } = {}) => {
        return orders.filter((order) => {
          if (where.fulfillment_date) {
            const dt = new Date(order.fulfillment_date);
            if (where.fulfillment_date.gte && dt < where.fulfillment_date.gte) return false;
            if (where.fulfillment_date.lt && dt >= where.fulfillment_date.lt) return false;
          }
          return true;
        });
      },
    },
  };
}

function makeAuthedApp(db) {
  return createApp({
    db,
    attachSession: (req, _res, next) => {
      req.admin = { id: 'admin-1', name: 'Owner' };
      next();
    },
  });
}

const sampleOrders = [
  {
    id: 'o-1',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-11-15T00:00:00.000Z'),
  },
  {
    id: 'o-2',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-12-01T00:00:00.000Z'),
  },
  {
    id: 'o-3',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-12-10T00:00:00.000Z'),
  },
  {
    id: 'o-4',
    status: 'DIBATALKAN',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-12T00:00:00.000Z'),
  },
  {
    id: 'o-5',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2025-12-05T00:00:00.000Z'),
  },
];

describe('API-16 GET /api/v1/dashboard/summary — Ringkasan Pesanan per Status', () => {
  it('mengembalikan total_orders aktif (DIPROSES + SELESAI) dan by_status tiga nilai tanpa filter', async () => {
    const app = makeAuthedApp(createSummaryMockDb(sampleOrders));
    const res = await request(app).get('/api/v1/dashboard/summary');

    expect(res.status).toBe(200);
    expect(res.body.data.total_orders).toBe(4);
    expect(res.body.data.by_status).toEqual([
      { status: 'DIPROSES', count: 2 },
      { status: 'SELESAI', count: 2 },
      { status: 'DIBATALKAN', count: 1 },
    ]);
    expect(res.body.meta.filters).toEqual({ month: null, year: null });
    expect(res.body.meta.empty).toBe(false);
    expect(res.body.meta.metric_definitions.total_orders).toContain('DIPROSES + SELESAI');
    expect(res.body.meta.metric_definitions.by_status).toContain('DIBATALKAN');
  });

  it('mendukung filter year saja, month saja, maupun kombinasi month dan year', async () => {
    const app = makeAuthedApp(createSummaryMockDb(sampleOrders));

    const yearRes = await request(app).get('/api/v1/dashboard/summary?year=2026');
    expect(yearRes.status).toBe(200);
    expect(yearRes.body.data.total_orders).toBe(3);
    expect(yearRes.body.data.by_status).toEqual([
      { status: 'DIPROSES', count: 1 },
      { status: 'SELESAI', count: 2 },
      { status: 'DIBATALKAN', count: 1 },
    ]);
    expect(yearRes.body.meta.filters).toEqual({ month: null, year: 2026 });

    const monthOnlyRes = await request(app).get('/api/v1/dashboard/summary?month=12');
    expect(monthOnlyRes.status).toBe(200);
    expect(monthOnlyRes.body.data.total_orders).toBe(3);
    expect(monthOnlyRes.body.meta.filters).toEqual({ month: 12, year: null });

    const comboRes = await request(app).get('/api/v1/dashboard/summary?month=12&year=2026');
    expect(comboRes.status).toBe(200);
    expect(comboRes.body.data.total_orders).toBe(2);
    expect(comboRes.body.data.by_status).toEqual([
      { status: 'DIPROSES', count: 0 },
      { status: 'SELESAI', count: 2 },
      { status: 'DIBATALKAN', count: 1 },
    ]);
  });

  it('mengembalikan meta.empty = true dan semua count 0 saat periode tidak memiliki data', async () => {
    const app = makeAuthedApp(createSummaryMockDb(sampleOrders));
    const res = await request(app).get('/api/v1/dashboard/summary?month=2&year=2024');

    expect(res.status).toBe(200);
    expect(res.body.data.total_orders).toBe(0);
    expect(res.body.data.by_status).toEqual([
      { status: 'DIPROSES', count: 0 },
      { status: 'SELESAI', count: 0 },
      { status: 'DIBATALKAN', count: 0 },
    ]);
    expect(res.body.meta.empty).toBe(true);
    expect(typeof res.body.meta.message).toBe('string');
  });

  it('menyediakan alias GET /api/v1/analytics/summary dan menyegarkan cache seketika saat invalidateAnalyticsCache dipanggil', async () => {
    const mutableOrders = sampleOrders.map((o) => ({ ...o }));
    const db = createSummaryMockDb(mutableOrders);
    const app = makeAuthedApp(db);

    const first = await request(app).get('/api/v1/analytics/summary?year=2026');
    expect(first.status).toBe(200);
    expect(first.body.data.total_orders).toBe(3);

    // Mutasi status salah satu pesanan menjadi DIBATALKAN lalu invalidasi cache
    mutableOrders[0].status = 'DIBATALKAN';
    invalidateAnalyticsCache();

    const refreshed = await request(app).get('/api/v1/analytics/summary?year=2026');
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.data.total_orders).toBe(2);
  });
});
