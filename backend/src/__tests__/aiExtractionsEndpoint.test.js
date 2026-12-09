import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { loadEnv } from '../config/env.js';

function makeValidAiResponse(overrides = {}) {
  return {
    extraction: {
      customer_name: 'Rina',
      customer_whatsapp: '081234567890',
      fulfillment_date: '2026-12-10',
      notes: '',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 2,
          pieces_per_box: 10,
          qty_pcs: 20,
          topping_option: 'CAMPUR',
        },
      ],
    },
    uncertain_fields: ['fulfillment_time'],
    missing_fields: [],
    warnings: ['Penyebutan jam tidak disimpan ke database.'],
    model_info: {
      provider: 'google-gemini-developer-api',
      model: 'gemini-3.5-flash-lite',
      prompt_version: 'v1.0.0',
    },
    latency_ms: 412,
    ...overrides,
  };
}

function makeFakeDb() {
  const drafts = [];
  const orders = [];
  return {
    drafts,
    orders,
    aiExtractionDraft: {
      create: vi.fn(async ({ data }) => {
        const record = { id: 'draft-uuid-1', ...data };
        drafts.push(record);
        return record;
      }),
    },
    order: {
      create: vi.fn(async ({ data }) => {
        orders.push(data);
        return data;
      }),
    },
  };
}

describe('POST /api/v1/ai/extractions', () => {
  const adminMiddleware = (req, _res, next) => {
    req.admin = { id: 'admin-1', name: 'Admin Sumoyaki' };
    next();
  };

  it('requires authenticated admin session', async () => {
    const db = makeFakeDb();
    const app = createApp({ db });
    const res = await request(app)
      .post('/api/v1/ai/extractions')
      .send({ raw_text: 'Pesan takoyaki 1 box isi 10 campur' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('calls GEN-01 with configured secret/url and saves result as PENDING draft (never order)', async () => {
    const db = makeFakeDb();
    const envConfig = loadEnv({
      NODE_ENV: 'test',
      INTERNAL_AI_SERVICE_URL: 'http://ai.internal:8000',
      INTERNAL_AI_SERVICE_SECRET: 'super-secret-value-1234',
      AI_REQUEST_TIMEOUT_MS: '75000',
      RAW_TEXT_RETENTION_DAYS: '30',
    });

    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => makeValidAiResponse(),
    }));

    const app = createApp({
      db,
      attachSession: adminMiddleware,
      envConfig,
      fetchImpl: fetchMock,
    });

    const res = await request(app)
      .post('/api/v1/ai/extractions')
      .send({ raw_text: 'Rina 081234567890 pesan takoyaki 2 box isi 10 campur besok jam 4' });

    expect(res.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [calledUrl, calledInit] = fetchMock.mock.calls[0];
    expect(calledUrl).toBe('http://ai.internal:8000/internal/v1/extractions');
    expect(calledInit.headers['X-Internal-Secret']).toBe('super-secret-value-1234');

    expect(res.body.data.draft_id).toBe('draft-uuid-1');
    expect(res.body.data.status).toBe('PENDING');
    expect(res.body.data.extraction.items[0].topping_option).toBe('CAMPUR');
    expect(db.drafts).toHaveLength(1);
    expect(db.orders).toHaveLength(0);
  });

  it('rejects out-of-schema AI responses containing topping_mode/topping_type/topping_components', async () => {
    const db = makeFakeDb();
    const envConfig = loadEnv({ NODE_ENV: 'test' });

    const badPayloads = [
      makeValidAiResponse({
        extraction: {
          ...makeValidAiResponse().extraction,
          items: [
            {
              product_type: 'TAKOYAKI',
              box_quantity: 1,
              pieces_per_box: 10,
              topping_option: 'CAMPUR',
              topping_mode: 'MIXED',
            },
          ],
        },
      }),
      makeValidAiResponse({
        extraction: {
          ...makeValidAiResponse().extraction,
          items: [
            {
              product_type: 'TAKOYAKI',
              box_quantity: 1,
              pieces_per_box: 8,
              topping_option: 'KEJU',
            },
          ],
        },
      }),
    ];

    for (const badPayload of badPayloads) {
      const fetchMock = vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => badPayload,
      }));
      const app = createApp({
        db,
        attachSession: adminMiddleware,
        envConfig,
        fetchImpl: fetchMock,
      });

      const res = await request(app)
        .post('/api/v1/ai/extractions')
        .send({ raw_text: 'Pesan takoyaki 1 box campur' });

      expect(res.status).toBe(502);
      expect(res.body.error.code).toBe('PROVIDER_ERROR');
      expect(res.body.error.fallback_to_manual).toBe(true);
      expect(db.drafts).toHaveLength(0);
    }
  });

  it('enforces configurable AI_REQUEST_TIMEOUT_MS and returns 504 AI_TIMEOUT with manual fallback', async () => {
    const db = makeFakeDb();
    const envConfig = loadEnv({
      NODE_ENV: 'test',
      AI_REQUEST_TIMEOUT_MS: '1000',
    });

    const slowFetch = vi.fn(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => {
            const abortErr = new Error('The operation was aborted');
            abortErr.name = 'AbortError';
            reject(abortErr);
          });
        })
    );

    const app = createApp({
      db,
      attachSession: adminMiddleware,
      envConfig,
      fetchImpl: slowFetch,
    });

    const res = await request(app)
      .post('/api/v1/ai/extractions')
      .send({ raw_text: 'Pesan takoyaki 1 box isi 10 octopus' });

    expect(res.status).toBe(504);
    expect(res.body.error.code).toBe('AI_TIMEOUT');
    expect(res.body.error.fallback_to_manual).toBe(true);
  }, 5000);

  it('maps 429 and 503 upstream provider failures with fallback_to_manual flag', async () => {
    const db = makeFakeDb();
    const envConfig = loadEnv({ NODE_ENV: 'test' });

    for (const [upstreamStatus, expectedCode] of [
      [429, 'QUOTA_EXCEEDED'],
      [503, 'AI_UNAVAILABLE'],
    ]) {
      const fetchMock = vi.fn(async () => ({
        ok: false,
        status: upstreamStatus,
        json: async () => ({ error: { code: expectedCode, message: 'upstream' } }),
      }));
      const app = createApp({
        db,
        attachSession: adminMiddleware,
        envConfig,
        fetchImpl: fetchMock,
      });

      const res = await request(app)
        .post('/api/v1/ai/extractions')
        .send({ raw_text: 'Pesan okonomiyaki 1 box keju' });

      expect(res.status).toBe(upstreamStatus);
      expect(res.body.error.code).toBe(expectedCode);
      expect(res.body.error.fallback_to_manual).toBe(true);
    }
  });
});
