import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createStatefulAuditDb({ failLogOnStatusUpdate = false } = {}) {
  const orders = [];
  const items = [];
  const statusLogs = [];

  const db = {
    order: {
      create: async ({ data }) => {
        const order = {
          id: `ord-${orders.length + 1}`,
          created_at: new Date('2026-12-06T08:00:00.000Z'),
          updated_at: new Date('2026-12-06T08:00:00.000Z'),
          ...data,
        };
        orders.push(order);
        return { ...order };
      },
      findUnique: async ({ where, include }) => {
        const found = orders.find((o) => o.id === where.id);
        if (!found) return null;
        if (!include) return { ...found };
        return {
          ...found,
          items: items.filter((it) => it.order_id === found.id),
          status_logs: statusLogs
            .filter((log) => log.order_id === found.id)
            .map((log) => ({
              ...log,
              changed_by_admin: log.changed_by_admin_id
                ? { id: log.changed_by_admin_id, name: 'Admin Audit' }
                : null,
            })),
        };
      },
      update: async ({ where, data }) => {
        const found = orders.find((o) => o.id === where.id);
        if (!found) return null;
        Object.assign(found, data, { updated_at: new Date('2026-12-06T09:00:00.000Z') });
        return { ...found };
      },
    },
    orderItem: {
      create: async ({ data }) => {
        const item = { id: `itm-${items.length + 1}`, ...data };
        items.push(item);
        return { ...item };
      },
    },
    orderStatusLog: {
      create: async ({ data }) => {
        if (failLogOnStatusUpdate && data.previous_status !== null) {
          throw new Error('Simulated order_status_logs insert failure');
        }
        const log = {
          id: `log-${statusLogs.length + 1}`,
          changed_at: new Date(Date.UTC(2026, 11, 6, 8 + statusLogs.length, 0, 0)),
          ...data,
        };
        statusLogs.push(log);
        return { ...log };
      },
    },
    $transaction: async (fn) => {
      const ordersSnap = orders.map((o) => ({ ...o }));
      const itemsSnap = items.map((i) => ({ ...i }));
      const logsSnap = statusLogs.map((l) => ({ ...l }));
      try {
        return await fn(db);
      } catch (err) {
        orders.splice(0, orders.length, ...ordersSnap);
        items.splice(0, items.length, ...itemsSnap);
        statusLogs.splice(0, statusLogs.length, ...logsSnap);
        throw err;
      }
    },
  };

  return { db, orders, statusLogs };
}

function makeAuthedApp(db) {
  return createApp({
    db,
    attachSession: (req, _res, next) => {
      req.admin = { id: 'admin-audit-1', name: 'Admin Audit' };
      next();
    },
  });
}

describe('Pencatatan Riwayat Status Pesanan (Task 13)', () => {
  it('mencatat riwayat status secara kronologis saat pesanan dibuat dan saat status diubah', async () => {
    const { db, statusLogs } = createStatefulAuditDb();
    const app = makeAuthedApp(db);

    const createRes = await request(app)
      .post('/api/v1/orders')
      .send({
        customer_name: 'Ibu Dewi',
        customer_whatsapp: '081234567890',
        fulfillment_date: '2026-12-07',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 2,
            pieces_per_box: 10,
            topping_option: 'OCTOPUS',
          },
        ],
      });

    expect(createRes.status).toBe(201);
    const orderId = createRes.body.data.id;
    expect(statusLogs).toHaveLength(1);
    expect(statusLogs[0].previous_status).toBeNull();
    expect(statusLogs[0].new_status).toBe('DIPROSES');

    // Update payment status should NOT add a status log
    const payRes = await request(app)
      .patch(`/api/v1/orders/${orderId}/payment-status`)
      .send({ payment_status: 'LUNAS' });
    expect(payRes.status).toBe(200);
    expect(statusLogs).toHaveLength(1);

    // Update order status DIPROSES -> SELESAI should add a status log
    const statusRes = await request(app)
      .patch(`/api/v1/orders/${orderId}/status`)
      .send({ status: 'SELESAI', notes: 'Diambil kurir' });
    expect(statusRes.status).toBe(200);
    expect(statusLogs).toHaveLength(2);

    // Invalid transition SELESAI -> DIBATALKAN should NOT add a status log
    const badRes = await request(app)
      .patch(`/api/v1/orders/${orderId}/status`)
      .send({ status: 'DIBATALKAN', notes: 'Batal' });
    expect(badRes.status).toBe(409);
    expect(statusLogs).toHaveLength(2);

    // Detail endpoint returns full chronological history
    const detailRes = await request(app).get(`/api/v1/orders/${orderId}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.status_logs).toHaveLength(2);
    expect(detailRes.body.data.status_logs[0]).toMatchObject({
      previous_status: null,
      new_status: 'DIPROSES',
      changed_by: 'Admin Audit',
    });
    expect(detailRes.body.data.status_logs[1]).toMatchObject({
      previous_status: 'DIPROSES',
      new_status: 'SELESAI',
      changed_by: 'Admin Audit',
      notes: 'Diambil kurir',
    });
  });

  it('melakukan rollback status pesanan jika pencatatan order_status_logs gagal', async () => {
    const { db, orders, statusLogs } = createStatefulAuditDb({
      failLogOnStatusUpdate: true,
    });
    const app = makeAuthedApp(db);

    const createRes = await request(app)
      .post('/api/v1/orders')
      .send({
        customer_name: 'Pak Andi',
        customer_whatsapp: '081234567891',
        fulfillment_date: '2026-12-07',
        items: [
          {
            product_type: 'OKONOMIYAKI',
            box_quantity: 1,
            pieces_per_box: 1,
            topping_option: 'KEJU',
          },
        ],
      });

    const orderId = createRes.body.data.id;
    const statusRes = await request(app)
      .patch(`/api/v1/orders/${orderId}/status`)
      .send({ status: 'SELESAI' });

    expect(statusRes.status).toBe(500);
    expect(orders[0].status).toBe('DIPROSES');
    expect(statusLogs).toHaveLength(1);
  });
});
