import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createOkonomiyakiMockDb(orders = []) {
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
    fulfillment_date: new Date('2026-12-02T00:00:00.000Z'),
    items: [
      { product_type: 'OKONOMIYAKI', box_quantity: 2, pieces_per_box: 1, topping_option: 'OCTOPUS' },
      { product_type: 'OKONOMIYAKI', box_quantity: 3, pieces_per_box: 1, topping_option: 'CAMPUR' },
    ],
  },
  {
    id: 'ord-2',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-12-08T00:00:00.000Z'),
    items: [
      { product_type: 'OKONOMIYAKI', box_quantity: 4, pieces_per_box: 1, topping_option: 'KEJU' },
      { product_type: 'TAKOYAKI', box_quantity: 2, pieces_per_box: 5, topping_option: 'OCTOPUS' },
    ],
  },
  {
    id: 'ord-3',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-12-10T00:00:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 1, pieces_per_box: 10, topping_option: 'CAMPUR' },
    ],
  },
  {
    id: 'ord-4',
    status: 'DIBATALKAN',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-12T00:00:00.000Z'),
    items: [
      { product_type: 'OKONOMIYAKI', box_quantity: 9, pieces_per_box: 1, topping_option: 'OCTOPUS' },
    ],
  },
  {
    id: 'ord-5',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-11-15T00:00:00.000Z'),
    items: [
      { product_type: 'OKONOMIYAKI', box_quantity: 5, pieces_per_box: 1, topping_option: 'CAMPUR' },
    ],
  },
];

describe('API-18 — Rincian Kartu Khusus Okonomiyaki (1 pcs/box)', () => {
  it('menghitung order_count unik, box_quantity, qty_pcs, product_share_pct, dan sebaran topping utuh tanpa DIBATALKAN', async () => {
    const app = makeAuthedApp(createOkonomiyakiMockDb(sampleOrders));
    const res = await request(app).get('/api/v1/analytics/products?month=12&year=2026');

    expect(res.status).toBe(200);
    // Active orders in Dec 2026:
    // TAKOYAKI: ord-2, ord-3 => 2 unique orders
    // OKONOMIYAKI: ord-1 (2+3=5 box), ord-2 (4 box) => 2 unique orders, 9 box, 9 pcs
    // totalProductOrders = 2 + 2 = 4 => product_share_pct = 50%
    expect(res.body.data.okonomiyaki).toEqual({
      label: 'Okonomiyaki',
      pieces_per_box: 1,
      order_count: 2,
      box_quantity: 9,
      qty_pcs: 9,
      product_share_pct: 50,
      toppings: [
        { topping_option: 'OCTOPUS', count: 1 },
        { topping_option: 'KEJU', count: 1 },
        { topping_option: 'CAMPUR', count: 1 },
      ],
    });

    const okonoProduct = res.body.data.products.find((p) => p.product_type === 'OKONOMIYAKI');
    expect(okonoProduct.order_count).toBe(res.body.data.okonomiyaki.order_count);
    expect(okonoProduct.box_quantity).toBe(res.body.data.okonomiyaki.box_quantity);
    expect(okonoProduct.qty_pcs).toBe(res.body.data.okonomiyaki.qty_pcs);
    expect(okonoProduct.product_share_pct).toBe(res.body.data.okonomiyaki.product_share_pct);

    const serialized = JSON.stringify(res.body);
    expect(serialized).not.toContain('price_per_box');
    expect(serialized).not.toContain('total_price');
    expect(serialized).not.toContain('Polos');
    expect(serialized).not.toContain('Sosis');
  });

  it('mengembalikan angka 0 dan meta.empty = true saat periode filter kosong', async () => {
    const app = makeAuthedApp(createOkonomiyakiMockDb(sampleOrders));
    const res = await request(app).get('/api/v1/analytics/products?month=1&year=2025');

    expect(res.status).toBe(200);
    expect(res.body.meta.empty).toBe(true);
    expect(res.body.data.okonomiyaki).toEqual({
      label: 'Okonomiyaki',
      pieces_per_box: 1,
      order_count: 0,
      box_quantity: 0,
      qty_pcs: 0,
      product_share_pct: 0,
      toppings: [
        { topping_option: 'OCTOPUS', count: 0 },
        { topping_option: 'KEJU', count: 0 },
        { topping_option: 'CAMPUR', count: 0 },
      ],
    });
  });
});
