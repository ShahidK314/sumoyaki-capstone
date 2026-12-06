import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createAnalyticsMockDb(initialOrders = []) {
  const orders = initialOrders.map((o) => ({
    ...o,
    items: (o.items || []).map((it) => ({ ...it })),
  }));
  const recordedQueries = [];

  const db = {
    order: {
      findMany: async ({ where = {}, include = {} } = {}) => {
        recordedQueries.push({ where, include });
        return orders
          .filter((order) => {
            if (where.status?.not && order.status === where.status.not) {
              return false;
            }
            if (where.fulfillment_date) {
              const dt = order.fulfillment_date instanceof Date
                ? order.fulfillment_date
                : new Date(order.fulfillment_date);
              if (where.fulfillment_date.gte && dt < where.fulfillment_date.gte) return false;
              if (where.fulfillment_date.lt && dt >= where.fulfillment_date.lt) return false;
            }
            return true;
          })
          .map((o) => ({
            ...o,
            ...(include.items ? { items: o.items } : {}),
          }));
      },
    },
  };

  return { db, orders, recordedQueries };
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

const seedOrders = [
  {
    id: 'ord-1',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-01T00:00:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 2, pieces_per_box: 10, topping_option: 'OCTOPUS' },
    ],
  },
  {
    id: 'ord-2',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-12-02T00:00:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 1, pieces_per_box: 5, topping_option: 'KEJU' },
      { product_type: 'OKONOMIYAKI', box_quantity: 3, pieces_per_box: 1, topping_option: 'CAMPUR' },
    ],
  },
  {
    id: 'ord-3',
    status: 'DIBATALKAN',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-03T00:00:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 5, pieces_per_box: 15, topping_option: 'OCTOPUS' },
    ],
  },
];

describe('Pengecualian Pesanan DIBATALKAN pada Metrik Permintaan (API-16..API-19)', () => {
  it('mengembalikan 401 UNAUTHENTICATED jika sesi Admin tidak ada', async () => {
    const { db } = createAnalyticsMockDb(seedOrders);
    const app = createApp({ db });

    for (const path of [
      '/api/v1/dashboard/summary',
      '/api/v1/analytics/toppings',
      '/api/v1/analytics/products',
      '/api/v1/analytics/trends',
    ]) {
      const res = await request(app).get(path);
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHENTICATED');
    }
  });

  it('menolak filter product_type, topping_option, atau month/year tidak valid dengan 422 VALIDATION_ERROR', async () => {
    const { db } = createAnalyticsMockDb(seedOrders);
    const app = makeAuthedApp(db);

    const resProductFilter = await request(app).get('/api/v1/analytics/products?product_type=TAKOYAKI');
    expect(resProductFilter.status).toBe(422);
    expect(resProductFilter.body.error.code).toBe('VALIDATION_ERROR');

    const resToppingFilter = await request(app).get('/api/v1/analytics/toppings?topping_option=OCTOPUS');
    expect(resToppingFilter.status).toBe(422);
    expect(resToppingFilter.body.error.code).toBe('VALIDATION_ERROR');

    const resBadMonth = await request(app).get('/api/v1/dashboard/summary?month=13');
    expect(resBadMonth.status).toBe(422);
    expect(resBadMonth.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('mengembalikan 502 ANALYTICS_UNAVAILABLE jika sumber analisis tidak tersedia', async () => {
    const app = makeAuthedApp(null);
    const res = await request(app).get('/api/v1/dashboard/summary');
    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe('ANALYTICS_UNAVAILABLE');
  });

  it('mengecualikan DIBATALKAN dari metrik permintaan tetapi tetap menghitungnya pada by_payment_status', async () => {
    const { db, orders, recordedQueries } = createAnalyticsMockDb(seedOrders);
    const app = makeAuthedApp(db);

    // BEFORE adding extra DIBATALKAN orders
    const [sumBefore, topBefore, prodBefore, trendBefore] = await Promise.all([
      request(app).get('/api/v1/dashboard/summary?month=12&year=2026'),
      request(app).get('/api/v1/analytics/toppings?month=12&year=2026'),
      request(app).get('/api/v1/analytics/products?month=12&year=2026'),
      request(app).get('/api/v1/analytics/trends?month=12&year=2026'),
    ]);

    expect(sumBefore.status).toBe(200);
    expect(sumBefore.body.data.total_orders).toBe(2);
    expect(sumBefore.body.data.by_status).toEqual([
      { status: 'DIPROSES', count: 1 },
      { status: 'SELESAI', count: 1 },
      { status: 'DIBATALKAN', count: 1 },
    ]);
    expect(sumBefore.body.data.by_payment_status).toEqual([
      { payment_status: 'BELUM_DIBAYAR', count: 2 },
      { payment_status: 'LUNAS', count: 1 },
    ]);
    expect(sumBefore.body.meta.excluded_status).toBe('DIBATALKAN');
    expect(sumBefore.body.meta.filters).toEqual({ month: 12, year: 2026 });

    // Verify source-level status != 'DIBATALKAN' was passed in DB queries for demand metrics
    const demandQueries = recordedQueries.filter((q) => q.where?.status?.not === 'DIBATALKAN');
    expect(demandQueries.length).toBeGreaterThanOrEqual(3);

    // Add 2 more DIBATALKAN orders (1 BELUM_DIBAYAR, 1 LUNAS)
    orders.push(
      {
        id: 'ord-4',
        status: 'DIBATALKAN',
        payment_status: 'BELUM_DIBAYAR',
        fulfillment_date: new Date('2026-12-04T00:00:00.000Z'),
        items: [
          { product_type: 'TAKOYAKI', box_quantity: 4, pieces_per_box: 10, topping_option: 'KEJU' },
        ],
      },
      {
        id: 'ord-5',
        status: 'DIBATALKAN',
        payment_status: 'LUNAS',
        fulfillment_date: new Date('2026-12-10T00:00:00.000Z'),
        items: [
          { product_type: 'OKONOMIYAKI', box_quantity: 6, pieces_per_box: 1, topping_option: 'CAMPUR' },
        ],
      }
    );

    // AFTER adding extra DIBATALKAN orders
    const [sumAfter, topAfter, prodAfter, trendAfter] = await Promise.all([
      request(app).get('/api/v1/dashboard/summary?month=12&year=2026'),
      request(app).get('/api/v1/analytics/toppings?month=12&year=2026'),
      request(app).get('/api/v1/analytics/products?month=12&year=2026'),
      request(app).get('/api/v1/analytics/trends?month=12&year=2026'),
    ]);

    // Demand metrics MUST NOT change
    expect(sumAfter.body.data.total_orders).toBe(sumBefore.body.data.total_orders);
    expect(topAfter.body.data).toEqual(topBefore.body.data);
    expect(prodAfter.body.data).toEqual(prodBefore.body.data);
    expect(trendAfter.body.data).toEqual(trendBefore.body.data);

    // Operational by_status (DIBATALKAN) and by_payment_status MUST increase
    expect(sumAfter.body.data.by_status).toEqual([
      { status: 'DIPROSES', count: 1 },
      { status: 'SELESAI', count: 1 },
      { status: 'DIBATALKAN', count: 3 },
    ]);
    expect(sumAfter.body.data.by_payment_status).toEqual([
      { payment_status: 'BELUM_DIBAYAR', count: 3 },
      { payment_status: 'LUNAS', count: 2 },
    ]);
  });

  it('mengembalikan 200 dengan meta.empty = true jika periode filter tidak memiliki data', async () => {
    const { db } = createAnalyticsMockDb(seedOrders);
    const app = makeAuthedApp(db);

    const res = await request(app).get('/api/v1/analytics/trends?month=1&year=2025');
    expect(res.status).toBe(200);
    expect(res.body.data.points).toEqual([]);
    expect(res.body.meta.empty).toBe(true);
    expect(typeof res.body.meta.message).toBe('string');
    expect(res.body.meta.filters).toEqual({ month: 1, year: 2025 });
  });
});
