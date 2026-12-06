import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createInMemoryOrderDb(initialOrders = []) {
  return {
    order: {
      findMany: async ({ where = {}, orderBy = { created_at: 'desc' }, skip = 0, take = 20 }) => {
        const filtered = applyWhere(initialOrders, where);
        const [field, dir] = Object.entries(orderBy)[0] || ['created_at', 'desc'];
        const sorted = [...filtered].sort((a, b) => {
          const av = a[field] instanceof Date ? a[field].getTime() : String(a[field]);
          const bv = b[field] instanceof Date ? b[field].getTime() : String(b[field]);
          return dir === 'asc' ? (av > bv ? 1 : -1) : av < bv ? 1 : -1;
        });
        return sorted.slice(skip, skip + take);
      },
      count: async ({ where = {} }) => applyWhere(initialOrders, where).length,
    },
  };
}

function applyWhere(rows, where) {
  return rows.filter((row) => {
    if (where.OR) {
      const matched = where.OR.some((cond) => {
        if (cond.customer_name?.contains) {
          return row.customer_name.toLowerCase().includes(cond.customer_name.contains.toLowerCase());
        }
        if (cond.order_code?.contains) {
          return row.order_code.toLowerCase().includes(cond.order_code.contains.toLowerCase());
        }
        return false;
      });
      if (!matched) return false;
    }
    if (where.status && row.status !== where.status) return false;
    if (where.payment_status && row.payment_status !== where.payment_status) return false;
    if (where.fulfillment_date) {
      const fd = row.fulfillment_date instanceof Date ? row.fulfillment_date : new Date(row.fulfillment_date);
      if (where.fulfillment_date.gte && fd < where.fulfillment_date.gte) return false;
      if (where.fulfillment_date.lte && fd > where.fulfillment_date.lte) return false;
    }
    return true;
  });
}

const sampleOrders = [
  {
    id: 'ord-1',
    order_code: 'SMY-20261201-AAA111',
    customer_name: 'Ibu Rina',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
    created_at: new Date('2026-12-01T10:00:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 2, pieces_per_box: 10, topping_option: 'CAMPUR' },
    ],
  },
  {
    id: 'ord-2',
    order_code: 'SMY-20261202-BBB222',
    customer_name: 'Budi Santoso',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-12-05T00:00:00.000Z'),
    created_at: new Date('2026-12-02T11:00:00.000Z'),
    items: [
      { product_type: 'OKONOMIYAKI', box_quantity: 1, pieces_per_box: 1, topping_option: 'OCTOPUS' },
    ],
  },
  {
    id: 'ord-3',
    order_code: 'SMY-20261203-CCC333',
    customer_name: 'Siti Aminah',
    status: 'DIBATALKAN',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-08T00:00:00.000Z'),
    created_at: new Date('2026-12-03T12:00:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 1, pieces_per_box: 5, topping_option: 'KEJU' },
    ],
  },
];

describe('API-05 — GET /api/v1/orders', () => {
  it('mengembalikan 401 UNAUTHENTICATED bila tidak ada sesi Admin', async () => {
    const app = createApp({ db: createInMemoryOrderDb(sampleOrders) });
    const res = await request(app).get('/api/v1/orders');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('mengembalikan daftar pesanan dengan item_summary, meta paginasi, dan tanpa field harga', async () => {
    const app = createApp({
      db: createInMemoryOrderDb(sampleOrders),
      attachSession: (req, _res, next) => {
        req.admin = { id: 'admin-1', name: 'Owner' };
        next();
      },
    });

    const res = await request(app).get('/api/v1/orders?page=1&per_page=2&sort=created_at:desc');
    expect(res.status).toBe(200);
    expect(res.body.meta).toEqual({ page: 1, per_page: 2, total: 3 });
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0]).toMatchObject({
      id: 'ord-3',
      order_code: 'SMY-20261203-CCC333',
      customer_name: 'Siti Aminah',
      status: 'DIBATALKAN',
      payment_status: 'BELUM_DIBAYAR',
      fulfillment_date: '2026-12-08',
      item_summary: '1 box Takoyaki (Keju)',
    });
    expect(res.body.data[0]).not.toHaveProperty('total_price');
    expect(res.body.data[0]).not.toHaveProperty('price_per_box');
  });

  it('mendukung filter q, status, payment_status, dan rentang tanggal pemenuhan', async () => {
    const app = createApp({
      db: createInMemoryOrderDb(sampleOrders),
      attachSession: (req, _res, next) => {
        req.admin = { id: 'admin-1', name: 'Owner' };
        next();
      },
    });

    const resQ = await request(app).get('/api/v1/orders?q=rina');
    expect(resQ.status).toBe(200);
    expect(resQ.body.data).toHaveLength(1);
    expect(resQ.body.data[0].order_code).toBe('SMY-20261201-AAA111');

    const resStatus = await request(app).get('/api/v1/orders?status=SELESAI&payment_status=LUNAS');
    expect(resStatus.status).toBe(200);
    expect(resStatus.body.data).toHaveLength(1);
    expect(resStatus.body.data[0].id).toBe('ord-2');

    const resDate = await request(app).get(
      '/api/v1/orders?fulfillment_date_from=2026-12-06&fulfillment_date_to=2026-12-08'
    );
    expect(resDate.status).toBe(200);
    expect(resDate.body.meta.total).toBe(2);
  });

  it('mengembalikan 422 VALIDATION_ERROR untuk filter tidak valid atau rentang tanggal terbalik', async () => {
    const app = createApp({
      db: createInMemoryOrderDb(sampleOrders),
      attachSession: (req, _res, next) => {
        req.admin = { id: 'admin-1', name: 'Owner' };
        next();
      },
    });

    const badStatus = await request(app).get('/api/v1/orders?status=SIAP_DIANTAR');
    expect(badStatus.status).toBe(422);
    expect(badStatus.body.error.code).toBe('VALIDATION_ERROR');

    const badRange = await request(app).get(
      '/api/v1/orders?fulfillment_date_from=2026-12-10&fulfillment_date_to=2026-12-05'
    );
    expect(badRange.status).toBe(422);
    expect(badRange.body.error.code).toBe('VALIDATION_ERROR');

    const badPerPage = await request(app).get('/api/v1/orders?per_page=250');
    expect(badPerPage.status).toBe(422);
    expect(badPerPage.body.error.code).toBe('VALIDATION_ERROR');
  });
});
