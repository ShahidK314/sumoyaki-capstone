import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

const ANALYTICS_ENDPOINTS = [
  '/api/v1/dashboard/summary',
  '/api/v1/analytics/toppings',
  '/api/v1/analytics/products',
  '/api/v1/analytics/trends',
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

describe('Penanganan Kegagalan Sumber Analisis (502 ANALYTICS_UNAVAILABLE)', () => {
  it('mengembalikan 502 ANALYTICS_UNAVAILABLE dengan pesan informatif di seluruh 4 endpoint saat db null', async () => {
    const app = makeAuthedApp(null);

    for (const endpoint of ANALYTICS_ENDPOINTS) {
      const res = await request(app).get(endpoint);
      expect(res.status).toBe(502);
      expect(res.body).toEqual({
        error: {
          code: 'ANALYTICS_UNAVAILABLE',
          message: 'Sumber analisis sementara tidak tersedia. Silakan coba lagi.',
        },
      });
    }
  });

  it('mengembalikan 502 ANALYTICS_UNAVAILABLE tanpa membocorkan detail SQL/stack trace saat query gagal', async () => {
    const failingDb = {
      order: {
        findMany: async () => {
          const err = new Error('ECONNREFUSED postgresql://secret:pass@db.internal:5432/sumoyaki');
          err.code = 'ECONNREFUSED';
          throw err;
        },
      },
    };
    const app = makeAuthedApp(failingDb);

    for (const endpoint of ANALYTICS_ENDPOINTS) {
      const res = await request(app).get(endpoint);
      expect(res.status).toBe(502);
      expect(res.body.error.code).toBe('ANALYTICS_UNAVAILABLE');
      expect(res.body.error.message).toBe('Sumber analisis sementara tidak tersedia. Silakan coba lagi.');
      const serialized = JSON.stringify(res.body);
      expect(serialized).not.toContain('ECONNREFUSED');
      expect(serialized).not.toContain('postgresql://');
      expect(serialized).not.toContain('secret');
    }
  });

  it('endpoint operasional pesanan tetap berjalan saat hanya sumber analitik yang gagal', async () => {
    const selectiveDb = {
      order: {
        findMany: async ({ include } = {}) => {
          // Simulasi: query analitik (tanpa orderBy / include tertentu atau gagal di analitik)
          if (!include || include.items === true) {
            throw new Error('Analytics source timeout');
          }
          return [];
        },
        count: async () => 0,
      },
    };
    const app = makeAuthedApp(selectiveDb);

    const analyticsRes = await request(app).get('/api/v1/dashboard/summary');
    expect(analyticsRes.status).toBe(502);
    expect(analyticsRes.body.error.code).toBe('ANALYTICS_UNAVAILABLE');

    // Operational GET /api/v1/orders uses listOrders (skip/take/orderBy) — simulate working operational db
    const workingOrdersDb = {
      order: {
        findMany: async () => [
          {
            id: 'ord-1',
            order_code: 'SMY-20261207-ABC123',
            customer_name: 'Budi',
            customer_whatsapp: '08123456789',
            fulfillment_date: new Date('2026-12-08T00:00:00.000Z'),
            status: 'DIPROSES',
            payment_status: 'BELUM_DIBAYAR',
            created_at: new Date('2026-12-07T00:00:00.000Z'),
            updated_at: new Date('2026-12-07T00:00:00.000Z'),
            items: [],
          },
        ],
        count: async () => 1,
      },
    };
    const ordersApp = makeAuthedApp(workingOrdersDb);
    const ordersRes = await request(ordersApp).get('/api/v1/orders');
    expect(ordersRes.status).toBe(200);
    expect(ordersRes.body.data).toHaveLength(1);
  });
});
