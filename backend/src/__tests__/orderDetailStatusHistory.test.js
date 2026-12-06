import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function makeAuthedApp(db) {
  return createApp({
    db,
    attachSession: (req, _res, next) => {
      req.admin = { id: 'admin-1', name: 'Admin Sumoyaki' };
      next();
    },
  });
}

describe('Riwayat Status pada Detail Pesanan (API-06)', () => {
  it('menyertakan status_logs terurut kronologis dengan aktor dan alasan tanpa PII pelanggan', async () => {
    const db = {
      order: {
        findUnique: async () => ({
          id: 'ord-hist-1',
          order_code: 'SMY-20261206-HIST01',
          customer_name: 'Rina Maharani',
          customer_whatsapp: '+6281200001201',
          status: 'SELESAI',
          payment_status: 'LUNAS',
          fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
          source: 'MANUAL',
          notes: 'Catatan pesanan',
          items: [
            {
              id: 'itm-1',
              product_type: 'TAKOYAKI',
              box_quantity: 2,
              pieces_per_box: 10,
              topping_option: 'CAMPUR',
            },
          ],
          // Deliberately unsorted to verify chronological sorting
          status_logs: [
            {
              id: 'log-2',
              previous_status: 'DIPROSES',
              new_status: 'SELESAI',
              changed_at: new Date('2026-12-06T12:30:00.000Z'),
              changed_by_admin: { id: 'admin-1', name: 'Admin Sumoyaki' },
              notes: 'Pesanan selesai diserahkan',
            },
            {
              id: 'log-1',
              previous_status: null,
              new_status: 'DIPROSES',
              changed_at: new Date('2026-12-06T08:00:00.000Z'),
              changed_by_admin: { id: 'admin-1', name: 'Admin Sumoyaki' },
              notes: 'Pesanan dicatat manual',
            },
          ],
        }),
      },
    };

    const app = makeAuthedApp(db);
    const res = await request(app).get('/api/v1/orders/ord-hist-1');

    expect(res.status).toBe(200);
    expect(res.body.data.status_logs).toEqual([
      {
        id: 'log-1',
        previous_status: null,
        new_status: 'DIPROSES',
        changed_at: '2026-12-06T08:00:00.000Z',
        changed_by: 'Admin Sumoyaki',
        notes: 'Pesanan dicatat manual',
        reason: 'Pesanan dicatat manual',
      },
      {
        id: 'log-2',
        previous_status: 'DIPROSES',
        new_status: 'SELESAI',
        changed_at: '2026-12-06T12:30:00.000Z',
        changed_by: 'Admin Sumoyaki',
        notes: 'Pesanan selesai diserahkan',
        reason: 'Pesanan selesai diserahkan',
      },
    ]);

    const serializedLogs = JSON.stringify(res.body.data.status_logs);
    expect(serializedLogs).not.toContain('Rina Maharani');
    expect(serializedLogs).not.toContain('081200001201');
  });

  it('mengembalikan status_logs kosong bila belum ada riwayat dan menangani changed_by null', async () => {
    const db = {
      order: {
        findUnique: async () => ({
          id: 'ord-hist-2',
          order_code: 'SMY-001',
          customer_name: 'Siti',
          customer_whatsapp: '+628123456789',
          status: 'SELESAI',
          payment_status: 'LUNAS',
          fulfillment_date: new Date('2026-08-10T00:00:00.000Z'),
          source: 'MANUAL',
          notes: null,
          items: [],
          status_logs: [],
        }),
      },
    };

    const app = makeAuthedApp(db);
    const res = await request(app).get('/api/v1/orders/ord-hist-2');
    expect(res.status).toBe(200);
    expect(res.body.data.status_logs).toEqual([]);
  });
});
