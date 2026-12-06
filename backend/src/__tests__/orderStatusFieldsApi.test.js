import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createOrderApiMockDb() {
  const orders = [
    {
      id: '550e8400-e29b-41d4-a716-446655440010',
      order_code: 'SMY-20261206-STATUS1',
      customer_name: 'Ani',
      customer_whatsapp: '+6281234567891',
      status: 'DIPROSES',
      payment_status: 'BELUM_DIBAYAR',
      fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
      source: 'MANUAL',
      notes: null,
      created_at: new Date('2026-12-06T08:00:00.000Z'),
      items: [
        {
          id: 'item-10',
          product_type: 'TAKOYAKI',
          box_quantity: 1,
          pieces_per_box: 10,
          topping_option: 'CAMPUR',
        },
      ],
      status_logs: [
        {
          previous_status: null,
          new_status: 'DIPROSES',
          changed_at: new Date('2026-12-06T08:00:00.000Z'),
        },
      ],
    },
  ];

  const findOrder = (id) => orders.find((o) => o.id === id) || null;

  const db = {
    order: {
      findMany: vi.fn(async () => orders),
      count: vi.fn(async () => orders.length),
      findUnique: vi.fn(async ({ where }) => findOrder(where.id)),
      update: vi.fn(async ({ where, data }) => {
        const order = findOrder(where.id);
        Object.assign(order, data);
        return order;
      }),
      create: vi.fn(async ({ data }) => {
        const row = { id: '550e8400-e29b-41d4-a716-446655440011', created_at: new Date(), ...data };
        orders.push(row);
        return row;
      }),
    },
    orderItem: {
      create: vi.fn(async ({ data }) => ({ id: 'item-new', ...data })),
      deleteMany: vi.fn(async () => ({ count: 0 })),
    },
    orderStatusLog: {
      create: vi.fn(async ({ data }) => ({ id: 'log-new', changed_at: new Date(), ...data })),
    },
    $transaction: vi.fn(async (fn) => fn(db)),
  };

  return db;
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

describe('Order Status & Payment Status in Order APIs (BR-04, BR-05, API-04..API-07)', () => {
  it('menyertakan status dan payment_status pada POST, GET list, GET detail, dan PATCH order', async () => {
    const db = createOrderApiMockDb();
    const app = makeAuthedApp(db);

    const createRes = await request(app)
      .post('/api/v1/orders')
      .send({
        customer_name: 'Budi',
        customer_whatsapp: '081234567892',
        fulfillment_date: '2026-12-06',
        items: [
          {
            product_type: 'OKONOMIYAKI',
            box_quantity: 1,
            pieces_per_box: 1,
            topping_option: 'OCTOPUS',
          },
        ],
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.status).toBe('DIPROSES');
    expect(createRes.body.data.payment_status).toBe('BELUM_DIBAYAR');

    const listRes = await request(app).get('/api/v1/orders');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data[0].status).toBe('DIPROSES');
    expect(listRes.body.data[0].payment_status).toBe('BELUM_DIBAYAR');

    const detailRes = await request(app).get('/api/v1/orders/550e8400-e29b-41d4-a716-446655440010');
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.status).toBe('DIPROSES');
    expect(detailRes.body.data.payment_status).toBe('BELUM_DIBAYAR');

    const patchRes = await request(app)
      .patch('/api/v1/orders/550e8400-e29b-41d4-a716-446655440010')
      .send({ customer_name: 'Ani Wijaya' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('DIPROSES');
    expect(patchRes.body.data.payment_status).toBe('BELUM_DIBAYAR');
  });

  it('menolak filter status lama (SIAP_DIANTAR / DIANTAR) dan menerima 3 status resmi + 2 status pembayaran', async () => {
    const db = createOrderApiMockDb();
    const app = makeAuthedApp(db);

    const invalidStatus = await request(app).get('/api/v1/orders?status=SIAP_DIANTAR');
    expect(invalidStatus.status).toBe(422);
    expect(invalidStatus.body.error.code).toBe('VALIDATION_ERROR');

    const validFilter = await request(app).get(
      '/api/v1/orders?status=DIBATALKAN&payment_status=LUNAS'
    );
    expect(validFilter.status).toBe(200);
  });
});
