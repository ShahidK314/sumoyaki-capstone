import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function makeAuthedApp(db) {
  return createApp({
    db,
    attachSession: (req, _res, next) => {
      req.admin = { id: 'admin-1', name: 'Admin Sumoyaki' };
      next();
    },
  });
}

describe('GET /api/v1/orders/:orderId/status-logs (Riwayat Status Tanpa PII)', () => {
  it('mengembalikan 401 UNAUTHENTICATED jika sesi Admin tidak ada', async () => {
    const app = createApp({
      db: { order: { findUnique: async () => null } },
    });
    const res = await request(app).get('/api/v1/orders/ord-1/status-logs');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('mengembalikan 404 ORDER_NOT_FOUND jika pesanan tidak ditemukan atau UUID tidak valid', async () => {
    const db = {
      order: {
        findUnique: async ({ where }) => {
          if (where.id === 'bad-uuid') {
            const err = new Error('Invalid UUID');
            err.code = 'P2023';
            throw err;
          }
          return null;
        },
      },
    };
    const app = makeAuthedApp(db);

    const resNotFound = await request(app).get('/api/v1/orders/ord-missing/status-logs');
    expect(resNotFound.status).toBe(404);
    expect(resNotFound.body.error.code).toBe('ORDER_NOT_FOUND');

    const resBadUuid = await request(app).get('/api/v1/orders/bad-uuid/status-logs');
    expect(resBadUuid.status).toBe(404);
    expect(resBadUuid.body.error.code).toBe('ORDER_NOT_FOUND');
  });

  it('mengembalikan riwayat status kronologis tanpa PII pelanggan maupun email/password admin', async () => {
    const db = {
      order: {
        findUnique: async ({ where, select }) => {
          expect(select.customer_name).toBeUndefined();
          expect(select.customer_whatsapp).toBeUndefined();
          if (where.id !== 'ord-1') return null;
          return {
            id: 'ord-1',
            customer_name: 'Ibu Rahasia',
            customer_whatsapp: '+6281299998888',
            status_logs: [
              {
                id: 'log-2',
                previous_status: 'DIPROSES',
                new_status: 'DIBATALKAN',
                changed_at: new Date('2026-12-06T11:00:00.000Z'),
                changed_by_admin: { id: 'admin-1', name: 'Admin Sumoyaki', email: 'admin@sumoyaki.id' },
                notes: 'Dibatalkan pelanggan',
              },
              {
                id: 'log-1',
                previous_status: null,
                new_status: 'DIPROSES',
                changed_at: new Date('2026-12-06T09:00:00.000Z'),
                changed_by_admin: { id: 'admin-1', name: 'Admin Sumoyaki', email: 'admin@sumoyaki.id' },
                notes: 'Pesanan dicatat manual',
              },
            ],
          };
        },
      },
    };
    const app = makeAuthedApp(db);

    const res = await request(app).get('/api/v1/orders/ord-1/status-logs');

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([
      {
        id: 'log-1',
        previous_status: null,
        new_status: 'DIPROSES',
        changed_at: '2026-12-06T09:00:00.000Z',
        changed_by: 'Admin Sumoyaki',
        notes: 'Pesanan dicatat manual',
        reason: 'Pesanan dicatat manual',
      },
      {
        id: 'log-2',
        previous_status: 'DIPROSES',
        new_status: 'DIBATALKAN',
        changed_at: '2026-12-06T11:00:00.000Z',
        changed_by: 'Admin Sumoyaki',
        notes: 'Dibatalkan pelanggan',
        reason: 'Dibatalkan pelanggan',
      },
    ]);

    const bodyStr = JSON.stringify(res.body);
    expect(bodyStr).not.toContain('Ibu Rahasia');
    expect(bodyStr).not.toContain('081299998888');
    expect(bodyStr).not.toContain('admin@sumoyaki.id');
  });
});
