import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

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

describe('POST /api/v1/public/order-tracking (API-10)', () => {
  const sampleOrder = {
    id: 42,
    order_code: 'SMY-20261206-A1B2C3',
    customer_name: 'Ibu Sari Dewi',
    customer_whatsapp: '+6281234567890',
    status: 'SELESAI',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
    items: [
      {
        product_type: 'TAKOYAKI',
        box_quantity: 2,
        pieces_per_box: 10,
        topping_option: 'CAMPUR',
      },
    ],
  };

  it('dapat diakses publik tanpa sesi admin dan mengembalikan detail baca-saja saat kode + WA cocok', async () => {
    const db = createMockDb([sampleOrder]);
    const app = createApp({ db });

    const res = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'smy-20261206-a1b2c3',
      customer_whatsapp: '081234567890',
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      data: {
        order_code: 'SMY-20261206-A1B2C3',
        customer_name: 'Ib* S*** D***',
        status: 'SELESAI',
        payment_status: 'BELUM_DIBAYAR',
        fulfillment_date: '2026-12-06',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 2,
            pieces_per_box: 10,
            topping_option: 'CAMPUR',
          },
        ],
      },
    });
    expect(res.body.data).not.toHaveProperty('customer_whatsapp');
    expect(res.body.data).not.toHaveProperty('id');
  });

  it('mengembalikan 401 TRACKING_VERIFICATION_FAILED yang identik jika kode tidak ada atau nomor WA salah', async () => {
    const db = createMockDb([sampleOrder]);
    const app = createApp({ db });

    const missingCodeRes = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'SMY-20261206-ZZZZZZ',
      customer_whatsapp: '081234567890',
    });

    const wrongPhoneRes = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'SMY-20261206-A1B2C3',
      customer_whatsapp: '089999999999',
    });

    expect(missingCodeRes.status).toBe(401);
    expect(wrongPhoneRes.status).toBe(401);
    expect(missingCodeRes.body).toEqual(wrongPhoneRes.body);
    expect(missingCodeRes.body).toEqual({
      error: {
        code: 'TRACKING_VERIFICATION_FAILED',
        message: 'Kode pesanan atau nomor WhatsApp tidak cocok.',
      },
    });
    expect(missingCodeRes.body).not.toHaveProperty('data');
  });

  it('mengembalikan 400 BAD_REQUEST jika body tidak lengkap', async () => {
    const db = createMockDb([sampleOrder]);
    const app = createApp({ db });

    const res = await request(app).post('/api/v1/public/order-tracking').send({
      order_code: 'SMY-20261206-A1B2C3',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
    expect(res.body).not.toHaveProperty('data');
  });

  it('memverifikasi data hasil seed (085300001107) secara konsisten untuk input 08..., +628..., dan 628...', async () => {
    const seededOrder = {
      ...sampleOrder,
      id: 1,
      order_code: 'SMY-001',
      customer_name: 'CUST-001',
      customer_whatsapp: '085300001107',
    };
    const db = createMockDb([seededOrder]);
    const app = createApp({ db });

    for (const variant of ['085300001107', '+6285300001107', '6285300001107', '0853-0000-1107']) {
      const res = await request(app).post('/api/v1/public/order-tracking').send({
        order_code: 'smy-001',
        customer_whatsapp: variant,
      });

      expect(res.status).toBe(200);
      expect(res.body.data.order_code).toBe('SMY-001');
      expect(res.body.data).not.toHaveProperty('customer_whatsapp');
    }
  });
});
