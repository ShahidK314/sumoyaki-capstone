import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createMutablePaymentDb(initialOrders = []) {
  const orders = initialOrders.map((o) => ({ ...o }));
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
        Object.assign(order, data, { updated_at: new Date('2026-12-06T12:30:00.000Z') });
        return order;
      },
    },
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

const baseOrder = {
  id: '550e8400-e29b-41d4-a716-446655440020',
  order_code: 'SMY-20261206-PAY001',
  customer_name: 'Pak Budi',
  customer_whatsapp: '+6281234567890',
  status: 'DIPROSES',
  payment_status: 'BELUM_DIBAYAR',
  fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
  updated_at: new Date('2026-12-06T10:00:00.000Z'),
};

describe('API-09 — PATCH /api/v1/orders/:orderId/payment-status', () => {
  it('mengembalikan 401 UNAUTHENTICATED jika sesi Admin tidak ada', async () => {
    const { db } = createMutablePaymentDb([baseOrder]);
    const app = createApp({ db });
    const res = await request(app)
      .patch(`/api/v1/orders/${baseOrder.id}/payment-status`)
      .send({ payment_status: 'LUNAS' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('mengembalikan 422 VALIDATION_ERROR jika payment_status di luar enum atau kosong', async () => {
    const { db } = createMutablePaymentDb([baseOrder]);
    const app = makeAuthedApp(db);

    const resInvalid = await request(app)
      .patch(`/api/v1/orders/${baseOrder.id}/payment-status`)
      .send({ payment_status: 'REFUND' });
    expect(resInvalid.status).toBe(422);
    expect(resInvalid.body.error.code).toBe('VALIDATION_ERROR');

    const resMissing = await request(app)
      .patch(`/api/v1/orders/${baseOrder.id}/payment-status`)
      .send({});
    expect(resMissing.status).toBe(422);
    expect(resMissing.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('mengembalikan 404 ORDER_NOT_FOUND jika pesanan tidak ditemukan atau UUID tidak valid', async () => {
    const { db } = createMutablePaymentDb([baseOrder]);
    const app = makeAuthedApp(db);

    const resNotFound = await request(app)
      .patch('/api/v1/orders/550e8400-e29b-41d4-a716-446655449999/payment-status')
      .send({ payment_status: 'LUNAS' });
    expect(resNotFound.status).toBe(404);
    expect(resNotFound.body.error.code).toBe('ORDER_NOT_FOUND');

    const resBadUuid = await request(app)
      .patch('/api/v1/orders/invalid-uuid-syntax/payment-status')
      .send({ payment_status: 'LUNAS' });
    expect(resBadUuid.status).toBe(404);
    expect(resBadUuid.body.error.code).toBe('ORDER_NOT_FOUND');
  });

  it('berhasil mengubah payment_status menjadi LUNAS dan kembali ke BELUM_DIBAYAR tanpa mengubah status pesanan', async () => {
    const { db, orders } = createMutablePaymentDb([
      { ...baseOrder, status: 'SELESAI' },
    ]);
    const app = makeAuthedApp(db);

    const resLunas = await request(app)
      .patch(`/api/v1/orders/${baseOrder.id}/payment-status`)
      .send({ payment_status: 'LUNAS' });

    expect(resLunas.status).toBe(200);
    expect(resLunas.body.data).toMatchObject({
      id: baseOrder.id,
      status: 'SELESAI',
      payment_status: 'LUNAS',
    });
    expect(typeof resLunas.body.data.updated_at).toBe('string');
    expect(orders[0].status).toBe('SELESAI');

    const resUnpaid = await request(app)
      .patch(`/api/v1/orders/${baseOrder.id}/payment-status`)
      .send({ payment_status: 'BELUM_DIBAYAR' });

    expect(resUnpaid.status).toBe(200);
    expect(resUnpaid.body.data.payment_status).toBe('BELUM_DIBAYAR');
    expect(resUnpaid.body.data.status).toBe('SELESAI');
  });

  it('tetap mengizinkan perubahan payment_status pada pesanan berstatus DIBATALKAN (Q-26)', async () => {
    const { db } = createMutablePaymentDb([
      { ...baseOrder, status: 'DIBATALKAN', payment_status: 'BELUM_DIBAYAR' },
    ]);
    const app = makeAuthedApp(db);

    const res = await request(app)
      .patch(`/api/v1/orders/${baseOrder.id}/payment-status`)
      .send({ payment_status: 'LUNAS' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('DIBATALKAN');
    expect(res.body.data.payment_status).toBe('LUNAS');
  });
});
