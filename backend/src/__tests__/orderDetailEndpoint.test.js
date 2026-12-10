import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createDetailMockDb(orders = []) {
  return {
    order: {
      findUnique: async ({ where }) => {
        if (where.id === 'invalid-uuid-syntax') {
          const err = new Error('Inconsistent column data');
          err.code = 'P2023';
          throw err;
        }
        if (where.order_code) {
          return orders.find((o) => o.order_code === where.order_code) || null;
        }
        return orders.find((o) => o.id === where.id) || null;
      },
    },
  };
}

const sampleOrder = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  order_code: 'SMY-20261206-A1B2C3',
  customer_name: 'Ibu Rina',
  customer_whatsapp: '+6281234567890',
  status: 'DIPROSES',
  payment_status: 'BELUM_DIBAYAR',
  fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
  source: 'MANUAL',
  notes: 'antar sore',
  items: [
    {
      id: 'item-1',
      product_type: 'TAKOYAKI',
      box_quantity: 2,
      pieces_per_box: 10,
      topping_option: 'CAMPUR',
    },
    {
      id: 'item-2',
      product_type: 'OKONOMIYAKI',
      box_quantity: 1,
      pieces_per_box: 1,
      topping_option: 'OCTOPUS',
    },
  ],
  status_logs: [
    {
      previous_status: null,
      new_status: 'DIPROSES',
      changed_at: new Date('2026-12-05T10:00:00.000Z'),
    },
  ],
};

function makeAuthedApp(db) {
  return createApp({
    db,
    attachSession: (req, _res, next) => {
      req.admin = { id: 'admin-1', name: 'Owner' };
      next();
    },
  });
}

describe('API-06 — GET /api/v1/orders/:orderId', () => {
  it('mengembalikan 401 UNAUTHENTICATED jika sesi Admin tidak ada', async () => {
    const app = createApp({ db: createDetailMockDb([sampleOrder]) });
    const res = await request(app).get(`/api/v1/orders/${sampleOrder.id}`);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('mengembalikan 200 dengan detail pesanan lengkap, qty_pcs turunan, dan tanpa field harga', async () => {
    const app = makeAuthedApp(createDetailMockDb([sampleOrder]));
    const res = await request(app).get(`/api/v1/orders/${sampleOrder.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      id: sampleOrder.id,
      order_code: 'SMY-20261206-A1B2C3',
      customer_name: 'Ibu Rina',
      customer_whatsapp: '+6281234567890',
      status: 'DIPROSES',
      payment_status: 'BELUM_DIBAYAR',
      fulfillment_date: '2026-12-06',
      source: 'MANUAL',
      notes: 'antar sore',
    });
    expect(res.body.data.items).toHaveLength(2);
    expect(res.body.data.items[0]).toMatchObject({
      product_type: 'TAKOYAKI',
      box_quantity: 2,
      pieces_per_box: 10,
      qty_pcs: 20,
      topping_option: 'CAMPUR',
    });
    expect(res.body.data.items[1]).toMatchObject({
      product_type: 'OKONOMIYAKI',
      box_quantity: 1,
      pieces_per_box: 1,
      qty_pcs: 1,
      topping_option: 'OCTOPUS',
    });
    expect(res.body.data).not.toHaveProperty('total_price');
    expect(res.body.data).not.toHaveProperty('price_per_box');
  });

  it('mendukung pencarian detail pesanan berdasarkan order_code (SMY-*) selain UUID id', async () => {
    const app = makeAuthedApp(createDetailMockDb([sampleOrder]));
    const res = await request(app).get(`/api/v1/orders/${sampleOrder.order_code}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(sampleOrder.id);
    expect(res.body.data.order_code).toBe(sampleOrder.order_code);
  });

  it('mengembalikan 404 ORDER_NOT_FOUND bila pesanan tidak ditemukan atau id tidak valid', async () => {
    const app = makeAuthedApp(createDetailMockDb([sampleOrder]));

    const missing = await request(app).get('/api/v1/orders/00000000-0000-0000-0000-000000000000');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('ORDER_NOT_FOUND');

    const invalidUuid = await request(app).get('/api/v1/orders/invalid-uuid-syntax');
    expect(invalidUuid.status).toBe(404);
    expect(invalidUuid.body.error.code).toBe('ORDER_NOT_FOUND');
  });

  it('mengembalikan 503 SERVICE_UNAVAILABLE bila database tidak tersedia', async () => {
    const app = makeAuthedApp(null);
    const res = await request(app).get(`/api/v1/orders/${sampleOrder.id}`);
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('SERVICE_UNAVAILABLE');
  });
});
