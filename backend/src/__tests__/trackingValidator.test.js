import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { validateOrderTrackingPayload } from '../validators/trackingValidator.js';

describe('Order Tracking Input Validation (TRA-11)', () => {
  it('menerima format kode pesanan baru maupun historis serta berbagai format WhatsApp Indonesia', () => {
    const modern = validateOrderTrackingPayload({
      order_code: '  smy-20261206-a1b2c3  ',
      customer_whatsapp: '0812-3456-7890',
    });
    expect(modern.ok).toBe(true);
    expect(modern.value).toEqual({
      order_code: 'SMY-20261206-A1B2C3',
      customer_whatsapp: '+6281234567890',
    });

    const historical = validateOrderTrackingPayload({
      order_code: 'smy-001',
      customer_whatsapp: '6281234567890',
    });
    expect(historical.ok).toBe(true);
    expect(historical.value).toEqual({
      order_code: 'SMY-001',
      customer_whatsapp: '+6281234567890',
    });
  });

  it('mengembalikan 422 VALIDATION_ERROR untuk format kode atau nomor WhatsApp yang tidak valid', async () => {
    const db = { order: { findUnique: vi.fn() } };
    const app = createApp({ db });

    const invalidCode = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'INVALID-123',
      customer_whatsapp: '081234567890',
    });
    expect(invalidCode.status).toBe(422);
    expect(invalidCode.body.error.code).toBe('VALIDATION_ERROR');
    expect(invalidCode.body.error.details[0].field).toBe('order_code');
    expect(invalidCode.body).not.toHaveProperty('data');

    const invalidPhone = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'SMY-20261206-A1B2C3',
      customer_whatsapp: '0215551234',
    });
    expect(invalidPhone.status).toBe(422);
    expect(invalidPhone.body.error.code).toBe('VALIDATION_ERROR');
    expect(invalidPhone.body.error.details[0].field).toBe('customer_whatsapp');
    expect(JSON.stringify(invalidPhone.body)).not.toContain('0215551234');
    expect(db.order.findUnique).not.toHaveBeenCalled();
  });

  it('mengembalikan 400 BAD_REQUEST jika field wajib kosong', async () => {
    const db = { order: { findUnique: vi.fn() } };
    const app = createApp({ db });

    const res = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: '   ',
      customer_whatsapp: '081234567890',
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
    expect(db.order.findUnique).not.toHaveBeenCalled();
  });
});
