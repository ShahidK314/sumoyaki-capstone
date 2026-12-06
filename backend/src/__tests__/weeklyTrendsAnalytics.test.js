import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createTrendMockDb(orders = []) {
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

const sampleOrders = [
  // Week 1: Monday 30 Nov 2026 - Sunday 6 Dec 2026 (2 active, 1 cancelled)
  {
    id: 'ord-1',
    status: 'DIPROSES',
    fulfillment_date: new Date('2026-12-01T00:00:00.000Z'), // Tue
  },
  {
    id: 'ord-2',
    status: 'SELESAI',
    fulfillment_date: new Date('2026-12-05T00:00:00.000Z'), // Sat
  },
  {
    id: 'ord-cancelled-1',
    status: 'DIBATALKAN',
    fulfillment_date: new Date('2026-12-03T00:00:00.000Z'), // Thu (excluded)
  },
  // Week 2: Monday 7 Dec 2026 - Sunday 13 Dec 2026 (1 active)
  {
    id: 'ord-3',
    status: 'SELESAI',
    fulfillment_date: new Date('2026-12-10T00:00:00.000Z'), // Thu
  },
  // Week 3: Monday 14 Dec 2026 - Sunday 20 Dec 2026 (only cancelled -> should not appear)
  {
    id: 'ord-cancelled-2',
    status: 'DIBATALKAN',
    fulfillment_date: new Date('2026-12-16T00:00:00.000Z'),
  },
  // Different month
  {
    id: 'ord-4',
    status: 'SELESAI',
    fulfillment_date: new Date('2026-11-18T00:00:00.000Z'),
  },
];

describe('API-19 GET /api/v1/analytics/trends — Tren Permintaan Mingguan', () => {
  it('mengagregasi jumlah pesanan aktif per minggu dengan granularity week dan rentang tanggal', async () => {
    const app = makeAuthedApp(createTrendMockDb(sampleOrders));
    const res = await request(app).get('/api/v1/analytics/trends?month=12&year=2026');

    expect(res.status).toBe(200);
    expect(res.body.data.granularity).toBe('week');
    expect(res.body.data.points).toEqual([
      {
        week_label: 'Mgg 1',
        date_range: '30 Nov–6 Des 2026',
        order_count: 2,
      },
      {
        week_label: 'Mgg 2',
        date_range: '7–13 Des 2026',
        order_count: 1,
      },
    ]);
    expect(res.body.meta.filters).toEqual({ month: 12, year: 2026 });
    expect(res.body.meta.empty).toBe(false);
    expect(res.body.meta.excluded_status).toBe('DIBATALKAN');
  });

  it('mengembalikan meta.empty = true dan points kosong jika hanya ada pesanan DIBATALKAN', async () => {
    const app = makeAuthedApp(
      createTrendMockDb([
        {
          id: 'ord-only-cancel',
          status: 'DIBATALKAN',
          fulfillment_date: new Date('2026-10-05T00:00:00.000Z'),
        },
      ])
    );

    const res = await request(app).get('/api/v1/analytics/trends?month=10&year=2026');
    expect(res.status).toBe(200);
    expect(res.body.data.granularity).toBe('week');
    expect(res.body.data.points).toEqual([]);
    expect(res.body.meta.empty).toBe(true);
  });
});
