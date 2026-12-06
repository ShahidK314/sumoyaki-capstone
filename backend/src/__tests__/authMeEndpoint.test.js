import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function createMockSessionStore(sessions = {}) {
  return {
    getSession: async (sid) => sessions[sid] || null,
  };
}

describe('Endpoint GET /api/v1/auth/me (API-02, Q-07)', () => {
  it('mengembalikan 401 UNAUTHENTICATED jika cookie sesi tidak ada', async () => {
    const app = createApp({ sessionStore: createMockSessionStore() });

    const res = await request(app).get('/api/v1/auth/me');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Sesi Admin tidak ditemukan atau telah berakhir.',
      },
    });
  });

  it('mengembalikan 401 UNAUTHENTICATED jika sesi tidak dikenal atau sudah kedaluwarsa', async () => {
    const sessionStore = createMockSessionStore({
      'expired-sid': {
        admin: { id: 'admin-1', name: 'Pemilik Sumoyaki' },
        expiresAt: new Date(Date.now() - 60_000).toISOString(),
      },
    });
    const app = createApp({ sessionStore });

    const invalidRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', ['sumoyaki_sid=unknown-sid']);
    expect(invalidRes.status).toBe(401);
    expect(invalidRes.body.error.code).toBe('UNAUTHENTICATED');

    const expiredRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', ['sumoyaki_sid=expired-sid']);
    expect(expiredRes.status).toBe(401);
    expect(expiredRes.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('mengembalikan 200 dengan identitas Admin (tanpa password_hash) jika sesi valid', async () => {
    const sessionStore = createMockSessionStore({
      'valid-sid-123': {
        admin: {
          id: 'admin-uuid-1',
          name: 'Pemilik Sumoyaki',
          password_hash: '$2b$10$shouldNeverLeak',
        },
        expiresAt: new Date(Date.now() + 3600_000).toISOString(),
      },
    });
    const app = createApp({ sessionStore });

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', ['sumoyaki_sid=valid-sid-123']);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      data: {
        admin: {
          id: 'admin-uuid-1',
          name: 'Pemilik Sumoyaki',
        },
      },
    });
    expect(JSON.stringify(res.body)).not.toContain('shouldNeverLeak');
  });
});
