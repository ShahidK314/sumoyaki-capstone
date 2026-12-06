import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createProductToppingMockDb(orders = []) {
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

const sampleOrders = [
  {
    id: 'ord-1',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-01T00:00:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 2, pieces_per_box: 5, topping_option: 'OCTOPUS' },
      { product_type: 'TAKOYAKI', box_quantity: 3, pieces_per_box: 10, topping_option: 'CAMPUR' },
    ],
  },
  {
    id: 'ord-2',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-12-05T00:00:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 1, pieces_per_box: 15, topping_option: 'KEJU' },
      { product_type: 'OKONOMIYAKI', box_quantity: 4, pieces_per_box: 1, topping_option: 'CAMPUR' },
    ],
  },
  {
    id: 'ord-3',
    status: 'DIBATALKAN',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 10, pieces_per_box: 15, topping_option: 'OCTOPUS' },
    ],
  },
];

describe('API-17 & API-18 — Rekap Produk, Porsi Takoyaki, dan Topping', () => {
  it('API-17 menghitung topping_frequency dan topping_box_count dengan CAMPUR utuh tanpa harga/komponen', async () => {
    const app = makeAuthedApp(createProductToppingMockDb(sampleOrders));
    const res = await request(app).get('/api/v1/analytics/toppings?month=12&year=2026');

    expect(res.status).toBe(200);
    expect(res.body.data.toppings).toEqual([
      { topping_option: 'OCTOPUS', topping_frequency: 1, topping_box_count: 2, share_pct: 25 },
      { topping_option: 'KEJU', topping_frequency: 1, topping_box_count: 1, share_pct: 25 },
      { topping_option: 'CAMPUR', topping_frequency: 2, topping_box_count: 7, share_pct: 50 },
    ]);
    expect(res.body.meta.filters).toEqual({ month: 12, year: 2026 });
    expect(res.body.meta.excluded_status).toBe('DIBATALKAN');
    expect(res.body.meta.empty).toBe(false);
    expect(res.body.meta.metric_definitions.topping_box_count).toContain('bukan jumlah komponen');

    const serialized = JSON.stringify(res.body);
    expect(serialized).not.toContain('price_per_box');
    expect(serialized).not.toContain('total_price');
    expect(serialized).not.toContain('Polos');
    expect(serialized).not.toContain('Sosis');
  });

  it('API-18 menghitung rekap produk, porsi Takoyaki (5, 10, 15 pcs), dan qty_pcs turunan tanpa DIBATALKAN', async () => {
    const app = makeAuthedApp(createProductToppingMockDb(sampleOrders));
    const res = await request(app).get('/api/v1/analytics/products?month=12&year=2026');

    expect(res.status).toBe(200);
    expect(res.body.data.products).toEqual([
      {
        product_type: 'TAKOYAKI',
        order_count: 2,
        box_quantity: 6,
        qty_pcs: 55,
        product_share_pct: 67,
      },
      {
        product_type: 'OKONOMIYAKI',
        order_count: 1,
        box_quantity: 4,
        qty_pcs: 4,
        product_share_pct: 33,
      },
    ]);

    expect(res.body.data.takoyaki_portions).toEqual([
      {
        label: 'Kecil',
        pieces_per_box: 5,
        order_count: 1,
        box_quantity: 2,
        qty_pcs: 10,
        takoyaki_share_pct: 50,
        toppings: [
          { topping_option: 'OCTOPUS', count: 1 },
          { topping_option: 'KEJU', count: 0 },
          { topping_option: 'CAMPUR', count: 0 },
        ],
      },
      {
        label: 'Sedang',
        pieces_per_box: 10,
        order_count: 1,
        box_quantity: 3,
        qty_pcs: 30,
        takoyaki_share_pct: 50,
        toppings: [
          { topping_option: 'OCTOPUS', count: 0 },
          { topping_option: 'KEJU', count: 0 },
          { topping_option: 'CAMPUR', count: 1 },
        ],
      },
      {
        label: 'Besar',
        pieces_per_box: 15,
        order_count: 1,
        box_quantity: 1,
        qty_pcs: 15,
        takoyaki_share_pct: 50,
        toppings: [
          { topping_option: 'OCTOPUS', count: 0 },
          { topping_option: 'KEJU', count: 1 },
          { topping_option: 'CAMPUR', count: 0 },
        ],
      },
    ]);
    expect(res.body.meta.excluded_status).toBe('DIBATALKAN');
    expect(res.body.meta.empty).toBe(false);
  });

  it('mengembalikan meta.empty = true pada API-17 dan API-18 saat periode kosong', async () => {
    const app = makeAuthedApp(createProductToppingMockDb(sampleOrders));

    const [topRes, prodRes] = await Promise.all([
      request(app).get('/api/v1/analytics/toppings?month=1&year=2024'),
      request(app).get('/api/v1/analytics/products?month=1&year=2024'),
    ]);

    expect(topRes.status).toBe(200);
    expect(topRes.body.meta.empty).toBe(true);
    expect(prodRes.status).toBe(200);
    expect(prodRes.body.meta.empty).toBe(true);
  });
});
