import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { buildOrdersWhere } from '../services/orderService.js';

function createFilterableOrderDb(orders) {
  const filterRows = (where = {}) =>
    orders.filter((row) => {
      if (where.OR) {
        const matched = where.OR.some((cond) => {
          if (cond.customer_name?.contains) {
            return row.customer_name.toLowerCase().includes(cond.customer_name.contains.toLowerCase());
          }
          if (cond.order_code?.contains) {
            return row.order_code.toLowerCase().includes(cond.order_code.contains.toLowerCase());
          }
          if (cond.customer_whatsapp?.contains) {
            return String(row.customer_whatsapp || '')
              .toLowerCase()
              .includes(cond.customer_whatsapp.contains.toLowerCase());
          }
          return false;
        });
        if (!matched) return false;
      }
      if (where.status && row.status !== where.status) return false;
      if (where.payment_status && row.payment_status !== where.payment_status) return false;
      if (where.fulfillment_date) {
        const fd = row.fulfillment_date;
        if (where.fulfillment_date.gte && fd < where.fulfillment_date.gte) return false;
        if (where.fulfillment_date.lte && fd > where.fulfillment_date.lte) return false;
      }
      return true;
    });

  return {
    order: {
      findMany: async ({ where = {}, orderBy = { created_at: 'desc' }, skip = 0, take = 20 }) => {
        const [field, dir] = Object.entries(orderBy)[0] || ['created_at', 'desc'];
        return [...filterRows(where)]
          .sort((a, b) => {
            const av = a[field].getTime();
            const bv = b[field].getTime();
            return dir === 'asc' ? av - bv : bv - av;
          })
          .slice(skip, skip + take);
      },
      count: async ({ where = {} }) => filterRows(where).length,
    },
  };
}

const seedOrders = [
  {
    id: 'ord-a',
    order_code: 'SMY-001',
    customer_name: 'Andi Wijaya',
    customer_whatsapp: '081200001111',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-08-10T00:00:00.000Z'),
    created_at: new Date('2026-08-09T10:00:00.000Z'),
    items: [{ product_type: 'TAKOYAKI', box_quantity: 2, pieces_per_box: 10, topping_option: 'CAMPUR' }],
  },
  {
    id: 'ord-b',
    order_code: 'SMY-20261206-X1Y2Z3',
    customer_name: 'Andi Pratama',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
    created_at: new Date('2026-12-05T09:00:00.000Z'),
    items: [{ product_type: 'TAKOYAKI', box_quantity: 1, pieces_per_box: 15, topping_option: 'OCTOPUS' }],
  },
  {
    id: 'ord-c',
    order_code: 'SMY-20261206-K9L8M7',
    customer_name: 'Dewi Lestari',
    status: 'DIPROSES',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
    created_at: new Date('2026-12-05T11:00:00.000Z'),
    items: [{ product_type: 'OKONOMIYAKI', box_quantity: 2, pieces_per_box: 1, topping_option: 'KEJU' }],
  },
];

function makeAuthedApp(db) {
  return createApp({
    db,
    attachSession: (req, _res, next) => {
      req.admin = { id: 'admin-1', name: 'Owner' };
      next();
    },
  });
}

describe('Pencarian dan Filter Endpoint Pesanan (API-05)', () => {
  it('membangun Prisma where clause secara akurat untuk kombinasi filter', () => {
    const where = buildOrdersWhere({
      q: '  SMY-001  ',
      status: 'DIPROSES',
      payment_status: 'LUNAS',
      fulfillment_date_from: '2026-12-01',
      fulfillment_date_to: '2026-12-31',
    });

    expect(where.OR).toEqual([
      { customer_name: { contains: 'SMY-001', mode: 'insensitive' } },
      { order_code: { contains: 'SMY-001', mode: 'insensitive' } },
      { customer_whatsapp: { contains: 'SMY-001', mode: 'insensitive' } },
    ]);
    expect(where.status).toBe('DIPROSES');
    expect(where.payment_status).toBe('LUNAS');
    expect(where.fulfillment_date.gte).toEqual(new Date('2026-12-01T00:00:00.000Z'));
    expect(where.fulfillment_date.lte).toEqual(new Date('2026-12-31T00:00:00.000Z'));
  });

  it('menggabungkan q, status, payment_status, dan tanggal tunggal serta mendukung kode historis SMY-001', async () => {
    const app = makeAuthedApp(createFilterableOrderDb(seedOrders));

    const combined = await request(app).get(
      '/api/v1/orders?q=andi&status=DIPROSES&payment_status=BELUM_DIBAYAR&fulfillment_date_from=2026-12-06&fulfillment_date_to=2026-12-06'
    );
    expect(combined.status).toBe(200);
    expect(combined.body.data).toHaveLength(1);
    expect(combined.body.data[0].order_code).toBe('SMY-20261206-X1Y2Z3');

    const historic = await request(app).get('/api/v1/orders?q=SMY-001');
    expect(historic.status).toBe(200);
    expect(historic.body.data).toHaveLength(1);
    expect(historic.body.data[0].id).toBe('ord-a');

    const byWa = await request(app).get('/api/v1/orders?q=081200001111');
    expect(byWa.status).toBe(200);
    expect(byWa.body.data).toHaveLength(1);
    expect(byWa.body.data[0].order_code).toBe('SMY-001');
  });

  it('mendukung pengurutan fulfillment_date:asc dan mengembalikan list kosong rapi jika tidak ada kecocokan', async () => {
    const app = makeAuthedApp(createFilterableOrderDb(seedOrders));

    const sorted = await request(app).get('/api/v1/orders?sort=fulfillment_date:asc');
    expect(sorted.status).toBe(200);
    expect(sorted.body.data[0].order_code).toBe('SMY-001');

    const empty = await request(app).get('/api/v1/orders?q=tidak-ada-pesanan');
    expect(empty.status).toBe(200);
    expect(empty.body).toEqual({
      data: [],
      meta: { page: 1, per_page: 20, total: 0 },
    });
  });

  it('menolak parameter sort tidak valid dengan 422 dan mengembalikan 503 bila db tidak tersedia', async () => {
    const app = makeAuthedApp(createFilterableOrderDb(seedOrders));
    const badSort = await request(app).get('/api/v1/orders?sort=total_price:desc');
    expect(badSort.status).toBe(422);
    expect(badSort.body.error.code).toBe('VALIDATION_ERROR');

    const noDbApp = makeAuthedApp(null);
    const downRes = await request(noDbApp).get('/api/v1/orders');
    expect(downRes.status).toBe(503);
    expect(downRes.body.error.code).toBe('SERVICE_UNAVAILABLE');
  });
});
