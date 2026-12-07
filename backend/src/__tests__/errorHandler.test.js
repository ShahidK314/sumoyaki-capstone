import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { errorHandler } from '../middleware/errorHandler.js';
import { AppError } from '../utils/appError.js';

function createTestErrorApp(thrower) {
  const app = express();
  app.get('/test-error', (req, res, next) => {
    try {
      thrower(req, res);
    } catch (err) {
      next(err);
    }
  });
  app.use(errorHandler);
  return app;
}

describe('Centralized errorHandler & AppError', () => {
  it('formats AppError 4xx with details and redacts PII phone numbers', async () => {
    const app = createTestErrorApp(() => {
      throw new AppError({
        statusCode: 422,
        code: 'VALIDATION_ERROR',
        message: 'Nomor +6281234567890 tidak valid untuk field customer_whatsapp.',
        details: [{ field: 'customer_whatsapp', message: 'Format tidak valid' }],
      });
    });

    const res = await request(app).get('/test-error');
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.message).not.toContain('081234567890');
    expect(res.body.error.message).not.toContain('+6281234567890');
    expect(res.body.error.details).toEqual([
      { field: 'customer_whatsapp', message: 'Format tidak valid' },
    ]);
  });

  it('masks unexpected 500 errors without leaking stack traces or SQL details', async () => {
    const app = createTestErrorApp(() => {
      throw new Error('SELECT * FROM orders WHERE secret_col = 123 failed');
    });

    const res = await request(app).get('/test-error');
    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Terjadi kesalahan internal pada server. Silakan coba beberapa saat lagi.',
      },
    });
  });

  it('maps Prisma P2002, P2025, and P1001/ECONNREFUSED safely', async () => {
    const p2002App = createTestErrorApp(() => {
      const err = new Error('Unique constraint failed');
      err.code = 'P2002';
      throw err;
    });
    const r1 = await request(p2002App).get('/test-error');
    expect(r1.status).toBe(409);
    expect(r1.body.error.code).toBe('CONFLICT');

    const p2025App = createTestErrorApp(() => {
      const err = new Error('Record not found');
      err.code = 'P2025';
      throw err;
    });
    const r2 = await request(p2025App).get('/test-error');
    expect(r2.status).toBe(404);
    expect(r2.body.error.code).toBe('NOT_FOUND');

    const p1001App = createTestErrorApp(() => {
      const err = new Error('Database unreachable');
      err.code = 'P1001';
      throw err;
    });
    const r3 = await request(p1001App).get('/test-error');
    expect(r3.status).toBe(503);
    expect(r3.body.error.code).toBe('SERVICE_UNAVAILABLE');

    const p2023App = createTestErrorApp(() => {
      const err = new Error('Invalid UUID');
      err.code = 'P2023';
      throw err;
    });
    const r4 = await request(p2023App).get('/test-error');
    expect(r4.status).toBe(404);
    expect(r4.body.error.code).toBe('NOT_FOUND');
  });

  it('redacts PII inside error details array', async () => {
    const app = createTestErrorApp(() => {
      throw new AppError({
        statusCode: 422,
        code: 'VALIDATION_ERROR',
        message: 'Data tidak valid.',
        details: [{ field: 'customer_whatsapp', message: 'Nomor 081234567890 tidak valid' }],
      });
    });

    const res = await request(app).get('/test-error');
    expect(res.status).toBe(422);
    expect(JSON.stringify(res.body)).not.toContain('081234567890');
    expect(res.body.error.details[0].message).toContain('[REDACTED_PHONE]');
  });
});
