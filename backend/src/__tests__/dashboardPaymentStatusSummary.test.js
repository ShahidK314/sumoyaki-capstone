import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createPaymentSummaryMockDb(initialOrders = []) {
  const orders = initialOrders.map((o) => ({ ...o }));
  const findOrder = (id) => orders.find((o) => o.id === id) || null;

  return {
    order: {
      findMany: async ({ where = {} } = {}) => {
        return orders.filter((order) => {
          if (where.status?.not && order.status === where.status.not) return false;
          if (where.fulfillment_date) {
            const dt = new Date(order.fulfillment_date);
            if (where.fulfillment_date.gte && dt < where.fulfillment_date.gte) return false;
            if (where.fulfillment_date.lt && dt >= where.fulfillment_date.lt) return false;
          }
          return true;
        });
      },
      findUnique: async ({ where }) => findOrder(where.id),
      update: async ({ where, data }) => {
        const order = findOrder(where.id);
        if (!order) return null;
        Object.assign(order, data, { updated_at: new Date('2026-12-10T10:00:00.000Z') });
        return order;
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

describe('API-16 by_payment_status — Ringkasan Status Pembayaran (Q-26, Q-36)', () => {
  it('menghitung seluruh pesanan operasional termasuk DIBATALKAN dan konsisten dengan by_status', async () => {
    const db = createPaymentSummaryMockDb([
      {
        id: '550e8400-e29b-41d4-a716-446655440101',
        order_code: 'SMY-20261201-AAA111',
        status: 'DIPROSES',
        payment_status: 'BELUM_DIBAYAR',
        fulfillment_date: new Date('2026-12-01T00:00:00.000Z'),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440102',
        order_code: 'SMY-20261202-BBB222',
        status: 'SELESAI',
        payment_status: 'LUNAS',
        fulfillment_date: new Date('2026-12-02T00:00:00.000Z'),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440103',
        order_code: 'SMY-20261203-CCC333',
        status: 'DIBATALKAN',
        payment_status: 'BELUM_DIBAYAR',
        fulfillment_date: new Date('2026-12-03T00:00:00.000Z'),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440104',
        order_code: 'SMY-20261120-DDD444',
        status: 'DIBATALKAN',
        payment_status: 'LUNAS',
        fulfillment_date: new Date('2026-11-20T00:00:00.000Z'),
      },
    ]);
    const app = makeAuthedApp(db);

    const res = await request(app).get('/api/v1/dashboard/summary?month=12&year=2026');
    expect(res.status).toBe(200);

    const totalOperationalFromByStatus = res.body.data.by_status.reduce(
      (sum, row) => sum + row.count,
      0
    );
    const totalPaymentStatus = res.body.data.by_payment_status.reduce(
      (sum, row) => sum + row.count,
      0
    );

    expect(res.body.data.total_orders).toBe(2);
    expect(totalOperationalFromByStatus).toBe(3);
    expect(totalPaymentStatus).toBe(totalOperationalFromByStatus);
    expect(totalPaymentStatus).toBeGreaterThan(res.body.data.total_orders);
    expect(res.body.data.by_payment_status).toEqual([
      { payment_status: 'BELUM_DIBAYAR', count: 2 },
      { payment_status: 'LUNAS', count: 1 },
    ]);
    expect(res.body.meta.metric_definitions.by_payment_status).toContain('DIBATALKAN');
    expect(res.body.meta.metric_definitions.total_orders).toContain('TIDAK termasuk');
  });

  it('memperbarui payment_status pada pesanan DIBATALKAN tetap mengubah by_payment_status tanpa mengubah total_orders', async () => {
    const cancelledOrderId = '550e8400-e29b-41d4-a716-446655440103';
    const db = createPaymentSummaryMockDb([
      {
        id: '550e8400-e29b-41d4-a716-446655440101',
        order_code: 'SMY-20261201-AAA111',
        status: 'DIPROSES',
        payment_status: 'BELUM_DIBAYAR',
        fulfillment_date: new Date('2026-12-01T00:00:00.000Z'),
      },
      {
        id: cancelledOrderId,
        order_code: 'SMY-20261203-CCC333',
        status: 'DIBATALKAN',
        payment_status: 'BELUM_DIBAYAR',
        fulfillment_date: new Date('2026-12-03T00:00:00.000Z'),
      },
    ]);
    const app = makeAuthedApp(db);

    const patchRes = await request(app)
      .patch(`/api/v1/orders/${cancelledOrderId}/payment-status`)
      .send({ payment_status: 'LUNAS' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.payment_status).toBe('LUNAS');
    expect(patchRes.body.data.status).toBe('DIBATALKAN');

    const summaryRes = await request(app).get('/api/v1/dashboard/summary?month=12&year=2026');
    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.data.total_orders).toBe(1);
    expect(summaryRes.body.data.by_payment_status).toEqual([
      { payment_status: 'BELUM_DIBAYAR', count: 1 },
      { payment_status: 'LUNAS', count: 1 },
    ]);
  });
});
