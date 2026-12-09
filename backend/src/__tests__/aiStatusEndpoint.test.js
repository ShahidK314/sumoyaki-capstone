import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { loadEnv } from '../config/env.js';

describe('GET /api/v1/ai/status', () => {
  const adminMiddleware = (req, _res, next) => {
    req.admin = { id: 'admin-1', name: 'Admin Sumoyaki' };
    next();
  };

  it('requires authenticated admin session', async () => {
    const app = createApp();
    const res = await request(app).get('/api/v1/ai/status');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns AVAILABLE when internal AI service health check reports ok and gemini_configured=true', async () => {
    const envConfig = loadEnv({
      NODE_ENV: 'test',
      INTERNAL_AI_SERVICE_URL: 'http://ai.internal:8000',
    });
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        data: {
          status: 'ok',
          service: 'sumoyaki-ai-service',
          gemini_configured: true,
          model: 'gemini-3.5-flash-lite',
        },
      }),
    }));

    const app = createApp({ attachSession: adminMiddleware, envConfig, fetchImpl: fetchMock });
    const res = await request(app).get('/api/v1/ai/status');

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://ai.internal:8000/internal/v1/health',
      expect.objectContaining({ method: 'GET' })
    );
    expect(res.body.data.available).toBe(true);
    expect(res.body.data.status).toBe('AVAILABLE');
    expect(res.body.data.gemini_configured).toBe(true);
    expect(res.body.data.model).toBe('gemini-3.5-flash-lite');
    expect(res.body.data.fallback_to_manual).toBe(false);
  });

  it('returns UNAVAILABLE with fallback_to_manual=true when internal AI service is unreachable', async () => {
    const envConfig = loadEnv({ NODE_ENV: 'test' });
    const fetchMock = vi.fn(async () => {
      throw new Error('ECONNREFUSED');
    });

    const app = createApp({ attachSession: adminMiddleware, envConfig, fetchImpl: fetchMock });
    const res = await request(app).get('/api/v1/ai/status');

    expect(res.status).toBe(200);
    expect(res.body.data.available).toBe(false);
    expect(res.body.data.status).toBe('UNAVAILABLE');
    expect(res.body.data.fallback_to_manual).toBe(true);
  });
});
