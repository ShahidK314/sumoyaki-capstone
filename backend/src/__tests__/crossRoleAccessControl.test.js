import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createMockSessionStore(sessions = {}) {
  return {
    getSession: async (sid) => sessions[sid] || null,
  };
}

describe('Pembatasan akses lintas peran & endpoint publik (LOG-13)', () => {
  const sampleOrder = {
    id: 101,
    order_code: 'SMY-20261207-ABC123',
    customer_name: 'Budi Santoso',
    customer_whatsapp: '+6281234567890',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-07T00:00:00.000Z'),
    items: [
      {
        product_type: 'OKONOMIYAKI',
        box_quantity: 1,
        pieces_per_box: 1,
        topping_option: 'OCTOPUS',
      },
    ],
  };

  it('menolak operasi tulis (PUT/PATCH/DELETE) dan GET pada endpoint pelacakan publik serta tidak menyediakan daftar pesanan publik', async () => {
    const db = {
      order: {
        findUnique: vi.fn(async () => sampleOrder),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
    };
    const app = createApp({ db, sessionStore: createMockSessionStore() });

    for (const method of ['get', 'put', 'patch', 'delete']) {
      const res = await request(app)[method]('/api/v1/public/order-tracking').send({
        status: 'SELESAI',
      });
      expect(res.status, `${method.toUpperCase()} /api/v1/public/order-tracking`).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    }

    const publicListRes = await request(app).get('/api/v1/public/orders');
    expect(publicListRes.status).toBe(404);
    expect(publicListRes.body.error.code).toBe('NOT_FOUND');

    const adminListWithoutSession = await request(app).get('/api/v1/orders');
    expect(adminListWithoutSession.status).toBe(401);
    expect(adminListWithoutSession.body.error.code).toBe('UNAUTHENTICATED');

    expect(db.order.findMany).not.toHaveBeenCalled();
    expect(db.order.create).not.toHaveBeenCalled();
    expect(db.order.update).not.toHaveBeenCalled();
    expect(db.order.delete).not.toHaveBeenCalled();
  });

  it('endpoint pelacakan publik bersifat baca-saja, tidak membocorkan keberadaan pesanan, dan tidak mengandung field harga', async () => {
    const db = {
      order: {
        findUnique: vi.fn(async ({ where }) =>
          where.order_code === sampleOrder.order_code ? sampleOrder : null
        ),
      },
    };
    const app = createApp({ db });

    const notFoundOrderRes = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'SMY-20261207-NOPE00',
      customer_whatsapp: '081234567890',
    });
    const wrongPhoneRes = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'SMY-20261207-ABC123',
      customer_whatsapp: '089999999999',
    });

    expect(notFoundOrderRes.status).toBe(401);
    expect(wrongPhoneRes.status).toBe(401);
    expect(notFoundOrderRes.body).toEqual(wrongPhoneRes.body);
    expect(notFoundOrderRes.body.error.code).toBe('TRACKING_VERIFICATION_FAILED');

    const okRes = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'SMY-20261207-ABC123',
      customer_whatsapp: '081234567890',
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data).not.toHaveProperty('customer_whatsapp');
    expect(okRes.body.data).not.toHaveProperty('price_per_box');
    expect(okRes.body.data).not.toHaveProperty('total_price');
  });

  it('mengizinkan Admin dengan sesi valid mengakses endpoint Admin yang terlindungi', async () => {
    const sessionStore = createMockSessionStore({
      'valid-admin-sid': {
        admin: { id: 'admin-1', name: 'Pemilik Sumoyaki' },
        expiresAt: new Date(Date.now() + 3600_000).toISOString(),
      },
    });
    const app = createApp({ sessionStore });

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', ['sumoyaki_sid=valid-admin-sid']);

    expect(meRes.status).toBe(200);
    expect(meRes.body).toEqual({
      data: {
        admin: {
          id: 'admin-1',
          name: 'Pemilik Sumoyaki',
        },
      },
    });
  });
});
