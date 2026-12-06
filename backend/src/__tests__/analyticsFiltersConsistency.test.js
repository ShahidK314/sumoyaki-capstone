import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

const ANALYTICS_ENDPOINTS = [
  '/api/v1/dashboard/summary',
  '/api/v1/analytics/toppings',
  '/api/v1/analytics/products',
  '/api/v1/analytics/trends',
];

const seedOrders = [
  {
    id: 'ord-nov-2025',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2025-11-10T00:00:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 1, pieces_per_box: 5, topping_option: 'OCTOPUS' },
    ],
  },
  {
    id: 'ord-dec-2025',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2025-12-15T00:00:00.000Z'),
    items: [
      { product_type: 'OKONOMIYAKI', box_quantity: 2, pieces_per_box: 1, topping_option: 'KEJU' },
    ],
  },
  {
    id: 'ord-dec-2026',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-03T00:00:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 3, pieces_per_box: 10, topping_option: 'CAMPUR' },
    ],
  },
];

function createFilterMockDb(orders = []) {
  return {
    order: {
      findMany: async ({ where = {}, include = {} } = {}) => {
        return orders
          .filter((order) => {
            if (where.status?.not && order.status === where.status.not) return false;
            if (where.fulfillment_date) {
              const dt = new Date(order.fulfillment_date);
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

describe('Filter Analitik Seragam (API-16..API-19)', () => {
  it('menolak product_type, topping_option, dan month/year tidak valid di seluruh 4 endpoint analitik', async () => {
    const app = makeAuthedApp(createFilterMockDb(seedOrders));

    const invalidQueries = [
      '?product_type=TAKOYAKI',
      '?topping_option=KEJU',
      '?month=0',
      '?month=13',
      '?month=abc',
      '?year=1999',
      '?year=2101',
    ];

    for (const endpoint of ANALYTICS_ENDPOINTS) {
      for (const qs of invalidQueries) {
        const res = await request(app).get(`${endpoint}${qs}`);
        expect(res.status).toBe(422);
        expect(res.body.error.code).toBe('VALIDATION_ERROR');
      }
    }
  });

  it('menggemakan meta.filters { month, year } secara seragam untuk semua kombinasi filter', async () => {
    const app = makeAuthedApp(createFilterMockDb(seedOrders));

    const cases = [
      { qs: '', expected: { month: null, year: null } },
      { qs: '?month=&year=', expected: { month: null, year: null } },
      { qs: '?month=12', expected: { month: 12, year: null } },
      { qs: '?year=2026', expected: { month: null, year: 2026 } },
      { qs: '?month=12&year=2026', expected: { month: 12, year: 2026 } },
    ];

    for (const endpoint of ANALYTICS_ENDPOINTS) {
      for (const { qs, expected } of cases) {
        const res = await request(app).get(`${endpoint}${qs}`);
        expect(res.status).toBe(200);
        expect(res.body.meta.filters).toEqual(expected);
      }
    }
  });

  it('menyaring data secara konsisten antar keempat endpoint saat month=12 tanpa year vs month=12&year=2026', async () => {
    const app = makeAuthedApp(createFilterMockDb(seedOrders));

    // month=12 only => ord-dec-2025 + ord-dec-2026 (2 active orders)
    const [sumDec, topDec, prodDec, trendDec] = await Promise.all(
      ANALYTICS_ENDPOINTS.map((ep) => request(app).get(`${ep}?month=12`))
    );
    expect(sumDec.body.data.total_orders).toBe(2);
    expect(topDec.body.data.toppings.reduce((s, t) => s + t.topping_frequency, 0)).toBe(2);
    expect(prodDec.body.data.products.reduce((s, p) => s + p.order_count, 0)).toBe(2);
    expect(trendDec.body.data.points.reduce((s, pt) => s + pt.order_count, 0)).toBe(2);

    // month=12&year=2026 => ord-dec-2026 only (1 active order)
    const [sum26, top26, prod26, trend26] = await Promise.all(
      ANALYTICS_ENDPOINTS.map((ep) => request(app).get(`${ep}?month=12&year=2026`))
    );
    expect(sum26.body.data.total_orders).toBe(1);
    expect(top26.body.data.toppings.reduce((s, t) => s + t.topping_frequency, 0)).toBe(1);
    expect(prod26.body.data.products.reduce((s, p) => s + p.order_count, 0)).toBe(1);
    expect(trend26.body.data.points.reduce((s, pt) => s + pt.order_count, 0)).toBe(1);
  });
});
