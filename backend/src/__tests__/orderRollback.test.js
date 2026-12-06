import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createTransactionalMockDb({ failOnItemIndex = null, failOnStatusLog = false, collideFirstOrder = false } = {}) {
  const committed = { orders: [], items: [], logs: [] };
  let seq = 1;
  let orderCreateCount = 0;

  return {
    committed,
    $transaction: async (fn) => {
      // Snapshot before transaction
      const staged = {
        orders: [...committed.orders],
        items: [...committed.items],
        logs: [...committed.logs],
      };
      let itemCallIndex = 0;

      const tx = {
        order: {
          create: async ({ data }) => {
            orderCreateCount += 1;
            if (collideFirstOrder && orderCreateCount === 1) {
              const err = new Error('Unique constraint failed on order_code');
              err.code = 'P2002';
              throw err;
            }
            const row = { id: `order-${seq++}`, created_at: new Date(), ...data };
            staged.orders.push(row);
            return row;
          },
        },
        orderItem: {
          create: async ({ data }) => {
            const currentIdx = itemCallIndex++;
            if (failOnItemIndex === currentIdx) {
              throw new Error('DB_WRITE_FAILED_ON_ITEM');
            }
            const row = { id: `item-${seq++}`, ...data };
            staged.items.push(row);
            return row;
          },
        },
        orderStatusLog: {
          create: async ({ data }) => {
            if (failOnStatusLog) {
              throw new Error('DB_WRITE_FAILED_ON_STATUS_LOG');
            }
            const row = { id: `log-${seq++}`, changed_at: new Date(), ...data };
            staged.logs.push(row);
            return row;
          },
        },
      };

      // Commit only if fn succeeds; otherwise discard staged changes (rollback)
      const result = await fn(tx);
      committed.orders = staged.orders;
      committed.items = staged.items;
      committed.logs = staged.logs;
      return result;
    },
  };
}

const VALID_BODY = {
  customer_name: 'Ibu Rina',
  customer_whatsapp: '0812-0000-1201',
  fulfillment_date: '2026-12-06',
  items: [
    {
      product_type: 'TAKOYAKI',
      box_quantity: 2,
      pieces_per_box: 10,
      topping_option: 'OCTOPUS',
    },
    {
      product_type: 'OKONOMIYAKI',
      box_quantity: 1,
      pieces_per_box: 1,
      topping_option: 'CAMPUR',
    },
  ],
};

describe('Rollback Transaksi Penyimpanan Pesanan (CAT-15, NFR-07)', () => {
  it('membatalkan seluruh transaksi (rollback) jika penyimpanan item ke-2 gagal tanpa sisa data parsial', async () => {
    const db = createTransactionalMockDb({ failOnItemIndex: 1 });
    const app = createApp({
      db,
      attachSession: (req, _res, next) => {
        req.admin = { id: 'admin-1' };
        next();
      },
    });

    const res = await request(app).post('/api/v1/orders').send(VALID_BODY);

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('INTERNAL_ERROR');
    expect(res.body.error.message).not.toContain('DB_WRITE_FAILED_ON_ITEM');
    expect(db.committed.orders).toHaveLength(0);
    expect(db.committed.items).toHaveLength(0);
    expect(db.committed.logs).toHaveLength(0);
  });

  it('membatalkan seluruh transaksi (rollback) jika pencatatan order_status_logs gagal', async () => {
    const db = createTransactionalMockDb({ failOnStatusLog: true });
    const app = createApp({
      db,
      attachSession: (req, _res, next) => {
        req.admin = { id: 'admin-1' };
        next();
      },
    });

    const res = await request(app).post('/api/v1/orders').send(VALID_BODY);

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('INTERNAL_ERROR');
    expect(db.committed.orders).toHaveLength(0);
    expect(db.committed.items).toHaveLength(0);
    expect(db.committed.logs).toHaveLength(0);
  });

  it('melakukan rollback percobaan yang bentrok P2002 lalu berhasil menyimpan tepat 1 pesanan pada retry', async () => {
    const db = createTransactionalMockDb({ collideFirstOrder: true });
    const app = createApp({
      db,
      attachSession: (req, _res, next) => {
        req.admin = { id: 'admin-1' };
        next();
      },
    });

    const res = await request(app).post('/api/v1/orders').send(VALID_BODY);

    expect(res.status).toBe(201);
    expect(db.committed.orders).toHaveLength(1);
    expect(db.committed.items).toHaveLength(2);
    expect(db.committed.logs).toHaveLength(1);
  });
});
