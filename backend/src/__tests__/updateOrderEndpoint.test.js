import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createMutableOrderDb(initialOrders = []) {
  const orders = initialOrders.map((o) => ({
    ...o,
    items: (o.items || []).map((it) => ({ ...it })),
    status_logs: (o.status_logs || []).map((l) => ({ ...l })),
  }));

  const findOrder = (id) => orders.find((o) => o.id === id) || null;

  const db = {
    order: {
      findUnique: async ({ where }) => {
        if (where.id === 'invalid-uuid-syntax') {
          const err = new Error('Inconsistent column data');
          err.code = 'P2023';
          throw err;
        }
        return findOrder(where.id);
      },
      update: async ({ where, data }) => {
        const order = findOrder(where.id);
        if (!order) return null;
        Object.assign(order, data);
        return order;
      },
    },
    orderItem: {
      deleteMany: async ({ where }) => {
        const order = findOrder(where.order_id);
        if (order) {
          order.items = [];
        }
        return { count: 0 };
      },
      create: async ({ data }) => {
        const order = findOrder(data.order_id);
        const created = {
          id: `item-${order.items.length + 1}`,
          ...data,
        };
        order.items.push(created);
        return created;
      },
    },
    $transaction: async (fn) => fn(db),
  };

  return { db, orders };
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

const sampleOrder = {
  id: '550e8400-e29b-41d4-a716-446655440001',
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
  ],
  status_logs: [
    {
      previous_status: null,
      new_status: 'DIPROSES',
      changed_at: new Date('2026-12-05T10:00:00.000Z'),
    },
  ],
};

describe('API-07 — PATCH /api/v1/orders/:orderId', () => {
  it('mengembalikan 401 UNAUTHENTICATED jika sesi Admin tidak ada', async () => {
    const { db } = createMutableOrderDb([sampleOrder]);
    const app = createApp({ db });
    const res = await request(app)
      .patch(`/api/v1/orders/${sampleOrder.id}`)
      .send({ customer_name: 'Ibu Rina Wati' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('mengembalikan 404 ORDER_NOT_FOUND jika pesanan tidak ditemukan atau UUID tidak valid', async () => {
    const { db } = createMutableOrderDb([sampleOrder]);
    const app = makeAuthedApp(db);

    const resMissing = await request(app)
      .patch('/api/v1/orders/550e8400-e29b-41d4-a716-446655449999')
      .send({ customer_name: 'Ibu Rina Wati' });
    expect(resMissing.status).toBe(404);
    expect(resMissing.body.error.code).toBe('ORDER_NOT_FOUND');

    const resInvalidUuid = await request(app)
      .patch('/api/v1/orders/invalid-uuid-syntax')
      .send({ customer_name: 'Ibu Rina Wati' });
    expect(resInvalidUuid.status).toBe(404);
    expect(resInvalidUuid.body.error.code).toBe('ORDER_NOT_FOUND');
  });

  it('mengembalikan 409 ORDER_LOCKED jika pesanan sudah berstatus DIBATALKAN', async () => {
    const cancelledOrder = { ...sampleOrder, status: 'DIBATALKAN' };
    const { db } = createMutableOrderDb([cancelledOrder]);
    const app = makeAuthedApp(db);

    const res = await request(app)
      .patch(`/api/v1/orders/${cancelledOrder.id}`)
      .send({ customer_name: 'Ibu Rina Wati' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ORDER_LOCKED');
  });

  it('mengembalikan 422 VALIDATION_ERROR untuk body kosong, status, field harga, atau ukuran box tidak valid', async () => {
    const { db } = createMutableOrderDb([sampleOrder]);
    const app = makeAuthedApp(db);

    const emptyRes = await request(app).patch(`/api/v1/orders/${sampleOrder.id}`).send({});
    expect(emptyRes.status).toBe(422);
    expect(emptyRes.body.error.code).toBe('VALIDATION_ERROR');

    const statusRes = await request(app)
      .patch(`/api/v1/orders/${sampleOrder.id}`)
      .send({ status: 'SELESAI' });
    expect(statusRes.status).toBe(422);
    expect(statusRes.body.error.code).toBe('VALIDATION_ERROR');

    const priceRes = await request(app)
      .patch(`/api/v1/orders/${sampleOrder.id}`)
      .send({ customer_name: 'Budi', price_per_box: 15000 });
    expect(priceRes.status).toBe(422);
    expect(priceRes.body.error.code).toBe('VALIDATION_ERROR');

    const invalidBoxRes = await request(app)
      .patch(`/api/v1/orders/${sampleOrder.id}`)
      .send({
        items: [
          {
            product_type: 'OKONOMIYAKI',
            box_quantity: 1,
            pieces_per_box: 5,
            topping_option: 'KEJU',
          },
        ],
      });
    expect(invalidBoxRes.status).toBe(422);
    expect(invalidBoxRes.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('memperbarui sebagian data pesanan tanpa mengubah order_code atau item yang tidak dikirim', async () => {
    const { db } = createMutableOrderDb([sampleOrder]);
    const app = makeAuthedApp(db);

    const res = await request(app)
      .patch(`/api/v1/orders/${sampleOrder.id}`)
      .send({
        customer_name: 'Ibu Rina Wati',
        customer_whatsapp: '081299998888',
        notes: 'antar jam 4',
      });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      id: sampleOrder.id,
      order_code: 'SMY-20261206-A1B2C3',
      customer_name: 'Ibu Rina Wati',
      customer_whatsapp: '+6281299998888',
      status: 'DIPROSES',
      payment_status: 'BELUM_DIBAYAR',
      fulfillment_date: '2026-12-06',
      notes: 'antar jam 4',
    });
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.items[0].qty_pcs).toBe(20);
  });

  it('mengganti daftar item dan tanggal pemenuhan sambil mempertahankan order_code yang sama', async () => {
    const { db } = createMutableOrderDb([sampleOrder]);
    const app = makeAuthedApp(db);

    const res = await request(app)
      .patch(`/api/v1/orders/${sampleOrder.id}`)
      .send({
        fulfillment_date: '2026-12-08',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 3,
            pieces_per_box: 15,
            topping_option: 'OCTOPUS',
          },
          {
            product_type: 'OKONOMIYAKI',
            box_quantity: 2,
            pieces_per_box: 1,
            topping_option: 'KEJU',
          },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.data.order_code).toBe('SMY-20261206-A1B2C3');
    expect(res.body.data.fulfillment_date).toBe('2026-12-08');
    expect(res.body.data.items).toHaveLength(2);
    expect(res.body.data.items[0]).toMatchObject({
      product_type: 'TAKOYAKI',
      box_quantity: 3,
      pieces_per_box: 15,
      qty_pcs: 45,
      topping_option: 'OCTOPUS',
    });
    expect(res.body.data.items[1]).toMatchObject({
      product_type: 'OKONOMIYAKI',
      box_quantity: 2,
      pieces_per_box: 1,
      qty_pcs: 2,
      topping_option: 'KEJU',
    });
  });
});
