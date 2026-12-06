import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createInMemoryMockDb() {
  const store = { orders: [], items: [], logs: [] };
  let seq = 1;

  const tx = {
    order: {
      create: vi.fn(async ({ data }) => {
        const row = { id: `order-${seq++}`, created_at: new Date(), ...data };
        store.orders.push(row);
        return row;
      }),
    },
    orderItem: {
      create: vi.fn(async ({ data }) => {
        const row = { id: `item-${seq++}`, ...data };
        store.items.push(row);
        return row;
      }),
    },
    orderStatusLog: {
      create: vi.fn(async ({ data }) => {
        const row = { id: `log-${seq++}`, changed_at: new Date(), ...data };
        store.logs.push(row);
        return row;
      }),
    },
  };

  return {
    store,
    $transaction: vi.fn(async (fn) => fn(tx)),
  };
}

describe('Endpoint POST /api/v1/orders (API-04)', () => {
  it('menolak permintaan tanpa sesi Admin dengan 401 UNAUTHENTICATED', async () => {
    const db = createInMemoryMockDb();
    const app = createApp({ db });

    const res = await request(app).post('/api/v1/orders').send({});
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('menolak payload tidak valid dengan 422 VALIDATION_ERROR sebelum menyentuh database', async () => {
    const db = createInMemoryMockDb();
    const app = createApp({
      db,
      attachSession: (req, _res, next) => {
        req.admin = { id: 'admin-1' };
        next();
      },
    });

    const res = await request(app)
      .post('/api/v1/orders')
      .send({
        customer_name: 'Ibu Rina',
        customer_whatsapp: '081200001201',
        fulfillment_date: '2026-12-06',
        total_price: 90000,
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 2,
            pieces_per_box: 1,
            topping_option: 'CAMPUR',
          },
        ],
      });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it('menyimpan pesanan manual secara transaksional (201) dengan status DIPROSES, BELUM_DIBAYAR, source MANUAL', async () => {
    const db = createInMemoryMockDb();
    const app = createApp({
      db,
      attachSession: (req, _res, next) => {
        req.admin = { id: 'admin-uuid-1' };
        next();
      },
    });

    const res = await request(app)
      .post('/api/v1/orders')
      .send({
        customer_name: 'Ibu Rina',
        customer_whatsapp: '0812-0000-1201',
        fulfillment_date: '2026-12-06',
        notes: 'antar sore',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 2,
            pieces_per_box: 10,
            topping_option: 'CAMPUR',
          },
          {
            product_type: 'OKONOMIYAKI',
            box_quantity: 1,
            pieces_per_box: 1,
            topping_option: 'OCTOPUS',
          },
        ],
      });

    expect(res.status).toBe(201);
    expect(res.body.data.order_code).toMatch(/^SMY-20261206-[A-Z0-9]{6}$/);
    expect(res.body.data.status).toBe('DIPROSES');
    expect(res.body.data.payment_status).toBe('BELUM_DIBAYAR');
    expect(res.body.data.source).toBe('MANUAL');
    expect(res.body.data.items).toHaveLength(2);
    expect(res.body.data.items[0].qty_pcs).toBe(20);
    expect(res.body.data.items[1].qty_pcs).toBe(1);
    expect(res.body.data).not.toHaveProperty('total_price');

    expect(db.store.orders).toHaveLength(1);
    expect(db.store.orders[0].customer_whatsapp).toBe('+6281200001201');
    expect(db.store.items).toHaveLength(2);
    expect(db.store.logs).toHaveLength(1);
    expect(db.store.logs[0].new_status).toBe('DIPROSES');
  });

  it('mengembalikan 503 SERVICE_UNAVAILABLE saat database tidak dapat dihubungi', async () => {
    const db = {
      $transaction: vi.fn().mockRejectedValue({ code: 'P1001', message: 'Can not reach db' }),
    };
    const app = createApp({
      db,
      attachSession: (req, _res, next) => {
        req.admin = { id: 'admin-1' };
        next();
      },
    });

    const res = await request(app)
      .post('/api/v1/orders')
      .send({
        customer_name: 'Budi',
        customer_whatsapp: '081300002284',
        fulfillment_date: '2026-12-06',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 1,
            pieces_per_box: 5,
            topping_option: 'KEJU',
          },
        ],
      });

    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('SERVICE_UNAVAILABLE');
  });
});
