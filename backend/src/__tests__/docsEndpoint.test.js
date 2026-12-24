import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { buildOpenApiSpec } from '../docs/openapi.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OPENAPI_SNAPSHOT_PATH = path.resolve(__dirname, '../../openapi.json');

describe('Dokumentasi API utama Express.js (LOG-14 / FS-17)', () => {
  const app = createApp();

  it('GET /api/v1/docs/openapi.json mengembalikan spesifikasi OpenAPI 3.0.3 lengkap tanpa field harga atau topping di luar skema', async () => {
    const res = await request(app).get('/api/v1/docs/openapi.json');

    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.paths).toHaveProperty('/health');
    expect(res.body.paths).toHaveProperty('/auth/login');
    expect(res.body.paths).toHaveProperty('/auth/me');
    expect(res.body.paths).toHaveProperty('/auth/logout');
    expect(res.body.paths).toHaveProperty('/orders');
    expect(res.body.paths).toHaveProperty('/orders/export');
    expect(res.body.paths).toHaveProperty('/orders/{orderId}');
    expect(res.body.paths).toHaveProperty('/orders/{orderId}/status');
    expect(res.body.paths).toHaveProperty('/orders/{orderId}/payment-status');
    expect(res.body.paths).toHaveProperty('/dashboard/summary');
    expect(res.body.paths).toHaveProperty('/analytics/toppings');
    expect(res.body.paths).toHaveProperty('/analytics/products');
    expect(res.body.paths).toHaveProperty('/analytics/trends');
    expect(res.body.paths).toHaveProperty('/ai/extractions');
    expect(res.body.paths).toHaveProperty('/ai/extractions/{draftId}');
    expect(res.body.paths).toHaveProperty('/ai/extractions/{draftId}/confirm');
    expect(res.body.paths).toHaveProperty('/ai/extractions/{draftId}/discard');
    expect(res.body.paths).toHaveProperty('/ai/drafts/{draftId}/confirm');
    expect(res.body.paths).toHaveProperty('/public/order-tracking');

    const serialized = JSON.stringify(res.body);
    expect(serialized).not.toContain('price_per_box');
    expect(serialized).not.toContain('total_price');
    expect(serialized).not.toContain('/internal/v1/');
  });

  it('file backend/openapi.json tersedia dan sinkron dengan buildOpenApiSpec()', () => {
    expect(fs.existsSync(OPENAPI_SNAPSHOT_PATH)).toBe(true);
    const snapshot = JSON.parse(fs.readFileSync(OPENAPI_SNAPSHOT_PATH, 'utf8'));
    expect(snapshot).toEqual(buildOpenApiSpec());
  });

  it('GET /api/v1/docs mengembalikan halaman Swagger UI HTML yang memuat openapi.json', async () => {
    const res = await request(app).get('/api/v1/docs');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/html');
    expect(res.text).toContain('/api/v1/docs/openapi.json');
    expect(res.text).toContain('SwaggerUIBundle');
  });
});
