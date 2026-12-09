import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createMutableStatusDb(initialOrders = []) {
  const orders = initialOrders.map((o) => ({
    ...o,
    status_logs: (o.status_logs || []).map((l) => ({ ...l })),
  }));
  const statusLogs = [];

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
        Object.assign(order, data, { updated_at: new Date('2026-12-06T12:00:00.000Z') });
        return order;
      },
    },
    orderStatusLog: {
      create: async ({ data }) => {
        const created = {
          id: `log-${statusLogs.length + 1}`,
          changed_at: new Date('2026-12-06T12:00:00.000Z'),
          ...data,
        };
        statusLogs.push(created);
        return created;
      },
    },
    $transaction: async (fn) => fn(db),
  };

  return { db, orders, statusLogs };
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
  id: '550e8400-e29b-41d4-a716-446655440010',
  order_code: 'SMY-20261206-STAT01',
  customer_name: 'Ibu Sari',
  customer_whatsapp: '+6281234567890',
  status: 'DIPROSES',
  payment_status: 'BELUM_DIBAYAR',
  fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
  source: 'MANUAL',
  updated_at: new Date('2026-12-06T10:00:00.000Z'),
};

describe('API-08 — PATCH /api/v1/orders/:orderId/status', () => {
  it('mengembalikan 401 UNAUTHENTICATED jika sesi Admin tidak ada', async () => {
    const { db } = createMutableStatusDb([baseOrder]);
    const app = createApp({ db });
    const res = await request(app)
      .patch(`/api/v1/orders/${baseOrder.id}/status`)
      .send({ status: 'SELESAI' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('mengembalikan 422 VALIDATION_ERROR jika status di luar enum atau kosong', async () => {
    const { db } = createMutableStatusDb([baseOrder]);
    const app = makeAuthedApp(db);

    const resInvalid = await request(app)
      .patch(`/api/v1/orders/${baseOrder.id}/status`)
      .send({ status: 'SIAP_DIANTAR' });

    expect(resInvalid.status).toBe(422);
    expect(resInvalid.body.error.code).toBe('VALIDATION_ERROR');

    const resMissing = await request(app)
      .patch(`/api/v1/orders/${baseOrder.id}/status`)
      .send({});

    expect(resMissing.status).toBe(422);
    expect(resMissing.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('mengembalikan 404 ORDER_NOT_FOUND jika pesanan tidak ditemukan atau UUID tidak valid', async () => {
    const { db } = createMutableStatusDb([baseOrder]);
    const app = makeAuthedApp(db);

    const resNotFound = await request(app)
      .patch('/api/v1/orders/550e8400-e29b-41d4-a716-446655449999/status')
      .send({ status: 'SELESAI' });
    expect(resNotFound.status).toBe(404);
    expect(resNotFound.body.error.code).toBe('ORDER_NOT_FOUND');

    const resBadUuid = await request(app)
      .patch('/api/v1/orders/invalid-uuid-syntax/status')
      .send({ status: 'SELESAI' });
    expect(resBadUuid.status).toBe(404);
    expect(resBadUuid.body.error.code).toBe('ORDER_NOT_FOUND');
  });

  it('berhasil mengubah status dari DIPROSES ke SELESAI tanpa mengubah payment_status dan mencatat riwayat', async () => {
    const { db, orders, statusLogs } = createMutableStatusDb([baseOrder]);
    const app = makeAuthedApp(db);

    const res = await request(app)
      .patch(`/api/v1/orders/${baseOrder.id}/status`)
      .send({ status: 'SELESAI', notes: 'Pesanan sudah diambil pelanggan' });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      id: baseOrder.id,
      order_code: baseOrder.order_code,
      status: 'SELESAI',
      payment_status: 'BELUM_DIBAYAR',
    });
    expect(typeof res.body.data.updated_at).toBe('string');
    expect(orders[0].status).toBe('SELESAI');
    expect(orders[0].payment_status).toBe('BELUM_DIBAYAR');
    expect(statusLogs).toHaveLength(1);
    expect(statusLogs[0]).toMatchObject({
      order_id: baseOrder.id,
      previous_status: 'DIPROSES',
      new_status: 'SELESAI',
      changed_by_admin_id: 'admin-1',
      notes: 'Pesanan sudah diambil pelanggan',
    });
  });

  it('berhasil mengubah status dari DIPROSES ke DIBATALKAN tanpa mengubah payment_status', async () => {
    const { db, statusLogs } = createMutableStatusDb([
      { ...baseOrder, payment_status: 'LUNAS' },
    ]);
    const app = makeAuthedApp(db);

    const res = await request(app)
      .patch(`/api/v1/orders/${baseOrder.id}/status`)
      .send({ status: 'DIBATALKAN', notes: 'pelanggan membatalkan' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('DIBATALKAN');
    expect(res.body.data.payment_status).toBe('LUNAS');
    expect(statusLogs[0]).toMatchObject({
      previous_status: 'DIPROSES',
      new_status: 'DIBATALKAN',
      notes: 'pelanggan membatalkan',
    });
  });

  it('menolak transisi dari status terminal SELESAI atau DIBATALKAN dengan 409 INVALID_STATUS_TRANSITION', async () => {
    const { db, statusLogs } = createMutableStatusDb([
      { ...baseOrder, id: '550e8400-e29b-41d4-a716-446655440011', status: 'SELESAI' },
      { ...baseOrder, id: '550e8400-e29b-41d4-a716-446655440012', status: 'DIBATALKAN' },
    ]);
    const app = makeAuthedApp(db);

    const resSelesaiToBatal = await request(app)
      .patch('/api/v1/orders/550e8400-e29b-41d4-a716-446655440011/status')
      .send({ status: 'DIBATALKAN' });
    expect(resSelesaiToBatal.status).toBe(409);
    expect(resSelesaiToBatal.body.error.code).toBe('INVALID_STATUS_TRANSITION');

    const resBatalToSelesai = await request(app)
      .patch('/api/v1/orders/550e8400-e29b-41d4-a716-446655440012/status')
      .send({ status: 'SELESAI' });
    expect(resBatalToSelesai.status).toBe(409);
    expect(resBatalToSelesai.body.error.code).toBe('INVALID_STATUS_TRANSITION');

    const resSelesaiToProses = await request(app)
      .patch('/api/v1/orders/550e8400-e29b-41d4-a716-446655440011/status')
      .send({ status: 'DIPROSES' });
    expect(resSelesaiToProses.status).toBe(409);
    expect(resSelesaiToProses.body.error.code).toBe('INVALID_STATUS_TRANSITION');

    const { db: dbDiproses, statusLogs: logsDiproses } = createMutableStatusDb([baseOrder]);
    const appDiproses = makeAuthedApp(dbDiproses);
    const resSameDiproses = await request(appDiproses)
      .patch(`/api/v1/orders/${baseOrder.id}/status`)
      .send({ status: 'DIPROSES' });
    expect(resSameDiproses.status).toBe(409);
    expect(resSameDiproses.body.error.code).toBe('INVALID_STATUS_TRANSITION');
    expect(logsDiproses).toHaveLength(0);

    expect(statusLogs).toHaveLength(0);
  });
});
