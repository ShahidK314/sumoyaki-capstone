import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { loadEnv } from '../config/env.js';
import { createInMemorySessionStore } from '../services/sessionStore.js';
import { hashPassword } from '../utils/password.js';

function createMockAdminDb(admins = []) {
  return {
    adminUser: {
      findUnique: async ({ where }) =>
        admins.find((a) => a.email.toLowerCase() === where.email.toLowerCase()) || null,
    },
    order: {
      findMany: async () => [],
      count: async () => 0,
    },
  };
}

describe('Admin Server-Side Session Auth (API-01..03, Q-07)', () => {
  const passwordHash = hashPassword('rahasia123');
  const mockAdmin = {
    id: 'admin-uuid-1',
    name: 'Pemilik Sumoyaki',
    email: 'admin@sumoyaki.id',
    password_hash: passwordHash,
  };

  function setupApp({ cookieSecure = false } = {}) {
    const db = createMockAdminDb([mockAdmin]);
    const sessionStore = createInMemorySessionStore({ ttlHours: 12 });
    const envConfig = loadEnv({
      ...process.env,
      NODE_ENV: cookieSecure ? 'production' : 'test',
      DATABASE_URL: 'postgresql://postgres:pass@localhost:5432/sumoyaki',
      SESSION_SECRET: 'a-very-long-production-session-secret-12345',
      INTERNAL_AI_SERVICE_SECRET: 'a-very-long-internal-secret-12345',
      SESSION_COOKIE_SECURE: String(cookieSecure),
    });
    return createApp({ db, sessionStore, envConfig });
  }

  it('melakukan login valid, menyetel cookie HttpOnly tanpa token di body, dan mengizinkan akses endpoint Admin', async () => {
    const app = setupApp({ cookieSecure: true });

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@sumoyaki.id',
      password: 'rahasia123',
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body).toEqual({
      data: {
        admin: {
          id: 'admin-uuid-1',
          name: 'Pemilik Sumoyaki',
        },
      },
    });
    expect(JSON.stringify(loginRes.body)).not.toContain(passwordHash);
    expect(loginRes.body.token).toBeUndefined();

    const setCookie = loginRes.headers['set-cookie']?.[0] || '';
    expect(setCookie).toContain('sumoyaki_sid=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('Secure');
    expect(setCookie).toContain('SameSite=None');

    const cookiePair = setCookie.split(';')[0];

    const meRes = await request(app).get('/api/v1/auth/me').set('Cookie', [cookiePair]);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.admin).toEqual({
      id: 'admin-uuid-1',
      name: 'Pemilik Sumoyaki',
    });
  });

  it('menolak login salah dengan 401 INVALID_CREDENTIALS dan membatasi percobaan gagal (429)', async () => {
    const app = setupApp();

    for (let i = 0; i < 5; i += 1) {
      const badRes = await request(app).post('/api/v1/auth/login').send({
        email: 'admin@sumoyaki.id',
        password: 'salahpassword',
      });
      expect(badRes.status).toBe(401);
      expect(badRes.body.error.code).toBe('INVALID_CREDENTIALS');
      expect(badRes.headers['set-cookie']).toBeUndefined();
    }

    const blockedRes = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@sumoyaki.id',
      password: 'rahasia123',
    });
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.body.error.code).toBe('RATE_LIMITED');
    expect(blockedRes.headers['retry-after']).toBeDefined();
  });

  it('membatasi percobaan login lintas email dari satu IP untuk mencegah password spraying', async () => {
    const app = setupApp();

    for (let i = 0; i < 20; i += 1) {
      const badRes = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', '198.51.100.77')
        .send({
          email: `user${i}@sumoyaki.id`,
          password: 'salahpassword',
        });
      expect(badRes.status).toBe(401);
    }

    const blockedIpRes = await request(app)
      .post('/api/v1/auth/login')
      .set('X-Forwarded-For', '198.51.100.77')
      .send({
        email: 'admin@sumoyaki.id',
        password: 'rahasia123',
      });
    expect(blockedIpRes.status).toBe(429);
    expect(blockedIpRes.body.error.code).toBe('RATE_LIMITED');
  });

  it('menolak akses endpoint Admin tanpa sesi (401) dan menghapus sesi saat logout sehingga cookie lama tidak berlaku', async () => {
    const app = setupApp();

    const unauthRes = await request(app).get('/api/v1/orders');
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.body.error.code).toBe('UNAUTHENTICATED');

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@sumoyaki.id',
      password: 'rahasia123',
    });
    const cookiePair = loginRes.headers['set-cookie'][0].split(';')[0];

    const logoutRes = await request(app).post('/api/v1/auth/logout').set('Cookie', [cookiePair]);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body).toEqual({ data: { logged_out: true } });
    expect(logoutRes.headers['set-cookie'][0]).toContain('Max-Age=0');

    const afterLogoutMe = await request(app).get('/api/v1/auth/me').set('Cookie', [cookiePair]);
    expect(afterLogoutMe.status).toBe(401);
    expect(afterLogoutMe.body.error.code).toBe('UNAUTHENTICATED');

    const afterLogoutOrders = await request(app).get('/api/v1/orders').set('Cookie', [cookiePair]);
    expect(afterLogoutOrders.status).toBe(401);
  });

  it('mendukung login bersamaan dari 2 perangkat (cookie jar terpisah) tanpa saling menendang dan logout hanya mencabut sesi perangkat tersebut', async () => {
    const app = setupApp();
    const sharedWifiIp = '203.0.113.25';

    // Perangkat A & Perangkat B login dengan akun Admin yang sama dari IP Wi-Fi yang sama
    const loginA = await request(app)
      .post('/api/v1/auth/login')
      .set('X-Forwarded-For', sharedWifiIp)
      .send({ email: 'admin@sumoyaki.id', password: 'rahasia123' });
    expect(loginA.status).toBe(200);
    const cookieA = loginA.headers['set-cookie'][0].split(';')[0];

    const loginB = await request(app)
      .post('/api/v1/auth/login')
      .set('X-Forwarded-For', sharedWifiIp)
      .send({ email: 'admin@sumoyaki.id', password: 'rahasia123' });
    expect(loginB.status).toBe(200);
    const cookieB = loginB.headers['set-cookie'][0].split(';')[0];

    // Setiap perangkat mendapatkan sessionId unik
    expect(cookieA).not.toBe(cookieB);

    // Keduanya tetap aktif bersamaan mengakses endpoint terproteksi
    const [meA, meB, ordersA, ordersB] = await Promise.all([
      request(app).get('/api/v1/auth/me').set('Cookie', [cookieA]),
      request(app).get('/api/v1/auth/me').set('Cookie', [cookieB]),
      request(app).get('/api/v1/orders').set('Cookie', [cookieA]),
      request(app).get('/api/v1/orders').set('Cookie', [cookieB]),
    ]);
    expect(meA.status).toBe(200);
    expect(meB.status).toBe(200);
    expect(ordersA.status).toBe(200);
    expect(ordersB.status).toBe(200);

    // Logout dari Perangkat B hanya menghapus sesi B; Perangkat A tetap aktif
    const logoutB = await request(app).post('/api/v1/auth/logout').set('Cookie', [cookieB]);
    expect(logoutB.status).toBe(200);

    const afterLogoutB = await request(app).get('/api/v1/auth/me').set('Cookie', [cookieB]);
    expect(afterLogoutB.status).toBe(401);

    const stillActiveA = await request(app).get('/api/v1/auth/me').set('Cookie', [cookieA]);
    expect(stillActiveA.status).toBe(200);
    expect(stillActiveA.body.data.admin.id).toBe('admin-uuid-1');
  });
});
