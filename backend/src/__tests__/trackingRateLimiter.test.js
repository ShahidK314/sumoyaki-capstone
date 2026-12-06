import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import { createApp } from '../app.js';
import { createPublicRouter } from '../routes/publicRoutes.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { loadEnv } from '../config/env.js';

function createMockDb(records = []) {
  return {
    order: {
      findUnique: vi.fn(async ({ where }) => {
        const found = records.find((r) => r.order_code === where.order_code);
        return found || null;
      }),
    },
  };
}

describe('Order Tracking Rate Limiting (TRA-12 / Q-30)', () => {
  const sampleOrder = {
    order_code: 'SMY-20261206-A1B2C3',
    customer_name: 'Sari',
    customer_whatsapp: '+6281234567890',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
    items: [],
  };

  it('menolak percobaan ke-6 untuk kode pesanan yang sama dengan 429 TOO_MANY_ATTEMPTS (meski beda IP)', async () => {
    const db = createMockDb([sampleOrder]);
    const app = createApp({ db });

    for (let i = 1; i <= 5; i += 1) {
      const res = await request(app)
        .post('/api/v1/public/order-tracking')
        .set('X-Forwarded-For', `198.51.100.${i}`)
        .send({
          order_code: 'SMY-20261206-A1B2C3',
          customer_whatsapp: '089999999999',
        });
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('TRACKING_VERIFICATION_FAILED');
    }

    const blockedRes = await request(app)
      .post('/api/v1/public/order-tracking')
      .set('X-Forwarded-For', '198.51.100.99')
      .send({
        order_code: 'SMY-20261206-A1B2C3',
        customer_whatsapp: '081234567890',
      });

    expect(blockedRes.status).toBe(429);
    expect(blockedRes.body).toEqual({
      error: {
        code: 'TOO_MANY_ATTEMPTS',
        message: 'Terlalu banyak percobaan verifikasi gagal. Silakan tunggu beberapa menit sebelum mencoba lagi.',
      },
    });
    expect(blockedRes.body).not.toHaveProperty('data');
    expect(blockedRes.headers['retry-after']).toBeDefined();
  });

  it('menghitung batas IP secara terpisah lintas IP dan membaca ambang dari konfigurasi Q-30', async () => {
    const db = createMockDb([sampleOrder]);
    const customEnv = loadEnv({
      NODE_ENV: 'test',
      TRACKING_RATE_LIMIT_MAX_PER_CODE: '5',
      TRACKING_RATE_LIMIT_MAX_PER_IP: '2',
      TRACKING_RATE_LIMIT_WINDOW_MINUTES: '15',
    });
    const app = createApp({ db, envConfig: customEnv });

    // IP A gagal 2x pada kode berbeda -> ke-3 dari IP A harus 429
    for (let i = 1; i <= 2; i += 1) {
      const res = await request(app)
        .post('/api/v1/public/order-tracking')
        .set('X-Forwarded-For', '203.0.113.10')
        .send({
          order_code: `SMY-00${i}`,
          customer_whatsapp: '089999999999',
        });
      expect(res.status).toBe(401);
    }

    const ipABlocked = await request(app)
      .post('/api/v1/public/order-tracking')
      .set('X-Forwarded-For', '203.0.113.10')
      .send({
        order_code: 'SMY-20261206-A1B2C3',
        customer_whatsapp: '081234567890',
      });
    expect(ipABlocked.status).toBe(429);

    // IP B tetap diizinkan dan berhasil
    const ipBAllowed = await request(app)
      .post('/api/v1/public/order-tracking')
      .set('X-Forwarded-For', '203.0.113.20')
      .send({
        order_code: 'SMY-20261206-A1B2C3',
        customer_whatsapp: '081234567890',
      });
    expect(ipBAllowed.status).toBe(200);
    expect(ipBAllowed.body.data.order_code).toBe('SMY-20261206-A1B2C3');
  });

  it('membuka kembali akses setelah jendela cooldown berakhir', async () => {
    let now = 1_700_000_000_000;
    const db = createMockDb([sampleOrder]);
    const customEnv = loadEnv({
      NODE_ENV: 'test',
      TRACKING_RATE_LIMIT_MAX_PER_CODE: '2',
      TRACKING_RATE_LIMIT_MAX_PER_IP: '10',
      TRACKING_RATE_LIMIT_WINDOW_MINUTES: '15',
    });

    const app = express();
    app.set('trust proxy', 1);
    app.use(express.json());
    app.use('/api/v1/public', createPublicRouter({ db, envConfig: customEnv, nowFn: () => now }));
    app.use(errorHandler);

    for (let i = 0; i < 2; i += 1) {
      const res = await request(app).post('/api/v1/public/order-tracking').send({
        order_code: 'SMY-20261206-A1B2C3',
        customer_whatsapp: '089999999999',
      });
      expect(res.status).toBe(401);
    }

    const blocked = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'SMY-20261206-A1B2C3',
      customer_whatsapp: '081234567890',
    });
    expect(blocked.status).toBe(429);

    // Majukan waktu melewati jendela 15 menit
    now += 15 * 60 * 1000 + 1;

    const afterCooldown = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'SMY-20261206-A1B2C3',
      customer_whatsapp: '081234567890',
    });
    expect(afterCooldown.status).toBe(200);
    expect(afterCooldown.body.data.order_code).toBe('SMY-20261206-A1B2C3');
  });
});
