import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { loadEnv } from '../config/env.js';

describe('Express server skeleton and middleware', () => {
  const app = createApp({
    envConfig: loadEnv({
      ...process.env,
      CORS_ORIGIN: 'https://sumoyaki.netlify.app',
    }),
  });

  it('sets security headers, X-Request-Id, and disables X-Powered-By on health check', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { status: 'ok' } });
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['referrer-policy']).toBe('no-referrer');
    expect(res.headers['permissions-policy']).toBe('camera=(), microphone=(), geolocation=()');
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('allows configured CORS origin with credentials and rejects disallowed origins with 403', async () => {
    const res = await request(app)
      .options('/api/v1/auth/login')
      .set('Origin', 'https://sumoyaki.netlify.app');

    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe('https://sumoyaki.netlify.app');
    expect(res.headers['access-control-allow-credentials']).toBe('true');

    const denied = await request(app)
      .post('/api/v1/auth/logout')
      .set('Origin', 'https://evil.example');

    expect(denied.status).toBe(403);
    expect(denied.body.error.code).toBe('CORS_ORIGIN_DENIED');
  });

  it('replaces unsafe X-Request-Id characters with a generated UUID', async () => {
    const res = await request(app)
      .get('/api/v1/health')
      .set('X-Request-Id', 'bad id with spaces;drop');

    expect(res.status).toBe(200);
    expect(res.headers['x-request-id']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
  });

  it('returns 404 JSON NOT_FOUND for unknown routes', async () => {
    const res = await request(app).get('/api/v1/tidak-ada');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'Endpoint yang diminta tidak ditemukan.',
      },
    });
  });

  it('returns 400 INVALID_JSON for malformed JSON body without leaking stack trace', async () => {
    const res = await request(app)
      .post('/api/v1/public/order-tracking')
      .set('Content-Type', 'application/json')
      .send('{"order_code": ');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: {
        code: 'INVALID_JSON',
        message: 'Format JSON pada body permintaan tidak valid.',
      },
    });
  });
});
