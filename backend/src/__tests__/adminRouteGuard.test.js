import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { requireAdmin, resolveAuthGuard } from '../middleware/authMiddleware.js';

function createMockSessionStore(sessions = {}) {
  return {
    getSession: async (sid) => sessions[sid] || null,
    deleteSession: async (sid) => {
      delete sessions[sid];
    },
  };
}

const ADMIN_ROUTES = [
  { method: 'get', path: '/api/v1/auth/me' },
  { method: 'get', path: '/api/v1/orders' },
  { method: 'post', path: '/api/v1/orders' },
  { method: 'get', path: '/api/v1/orders/order-1' },
  { method: 'patch', path: '/api/v1/orders/order-1' },
  { method: 'patch', path: '/api/v1/orders/order-1/status' },
  { method: 'patch', path: '/api/v1/orders/order-1/payment-status' },
  { method: 'get', path: '/api/v1/orders/order-1/status-logs' },
  { method: 'get', path: '/api/v1/dashboard/summary' },
  { method: 'get', path: '/api/v1/analytics/toppings' },
  { method: 'get', path: '/api/v1/analytics/products' },
  { method: 'get', path: '/api/v1/analytics/trends' },
  { method: 'get', path: '/api/v1/ai/status' },
  { method: 'post', path: '/api/v1/ai/extractions' },
  { method: 'patch', path: '/api/v1/ai/drafts/draft-1' },
  { method: 'post', path: '/api/v1/ai/drafts/draft-1/confirm' },
];

describe('Middleware penjagaan rute Admin (LOG-12 / authMiddleware)', () => {
  it('requireAdmin memanggil next() saat req.admin.id ada dan menolak 401 saat tidak ada', () => {
    const next = vi.fn();
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };

    requireAdmin({ admin: { id: 'admin-1', name: 'Pemilik' } }, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();

    const nextMissing = vi.fn();
    requireAdmin({ admin: null }, res, nextMissing);
    expect(nextMissing).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Sesi Admin tidak ditemukan atau telah berakhir.',
      },
    });
  });

  it('resolveAuthGuard memakai custom guard bila diberikan dan fallback ke requireAdmin', () => {
    const customGuard = vi.fn();
    expect(resolveAuthGuard(customGuard)).toBe(customGuard);
    expect(resolveAuthGuard(null)).toBe(requireAdmin);
    expect(resolveAuthGuard(undefined)).toBe(requireAdmin);
  });

  it('menolak seluruh endpoint Admin dengan 401 UNAUTHENTICATED tanpa sesi atau dengan sesi kedaluwarsa', async () => {
    const sessionStore = createMockSessionStore({
      'expired-sid': {
        admin: { id: 'admin-1', name: 'Pemilik Sumoyaki' },
        expiresAt: new Date(Date.now() - 60_000).toISOString(),
      },
    });
    const app = createApp({ sessionStore });

    for (const route of ADMIN_ROUTES) {
      const noCookieRes = await request(app)[route.method](route.path).send({});
      expect(noCookieRes.status, `${route.method.toUpperCase()} ${route.path} without cookie`).toBe(401);
      expect(noCookieRes.body?.error?.code).toBe('UNAUTHENTICATED');

      const expiredCookieRes = await request(app)
        [route.method](route.path)
        .set('Cookie', ['sumoyaki_sid=expired-sid'])
        .send({});
      expect(expiredCookieRes.status, `${route.method.toUpperCase()} ${route.path} with expired cookie`).toBe(401);
      expect(expiredCookieRes.body?.error?.code).toBe('UNAUTHENTICATED');
    }
  });

  it('mengizinkan rute publik (/api/v1/health, /api/v1/auth/login, /api/v1/public/order-tracking) tanpa sesi Admin', async () => {
    const app = createApp({ sessionStore: createMockSessionStore() });

    const healthRes = await request(app).get('/api/v1/health');
    expect(healthRes.status).toBe(200);

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@sumoyaki.id',
      password: 'password123',
    });
    expect(loginRes.status).not.toBe(401);

    const trackingRes = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'SMY-001',
      whatsapp_last4: '1234',
    });
    expect(trackingRes.body?.error?.code).not.toBe('UNAUTHENTICATED');
  });
});
