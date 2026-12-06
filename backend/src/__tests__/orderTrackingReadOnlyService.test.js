import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import {
  getReadOnlyOrderDetail,
  maskCustomerName,
  serializeTrackedOrder,
} from '../services/orderTrackingService.js';

describe('Read-Only Order Detail Service (TRA-10)', () => {
  it('hanya mengembalikan field baca-saja yang diizinkan dan menghapus field sensitif/internal', () => {
    const rawOrder = {
      id: 99,
      order_code: 'SMY-20261206-XYZ123',
      customer_name: 'Budi Santoso',
      customer_whatsapp: '+6281234567890',
      notes: 'Jangan terlalu pedas',
      source: 'MANUAL',
      status: 'DIPROSES',
      payment_status: 'BELUM_DIBAYAR',
      fulfillment_date: new Date('2026-12-06T00:00:00.000Z'),
      created_at: new Date(),
      updated_at: new Date(),
      status_history: [{ from_status: null, to_status: 'DIPROSES' }],
      items: [
        {
          id: 1,
          order_id: 99,
          product_type: 'OKONOMIYAKI',
          box_quantity: 1,
          pieces_per_box: 1,
          topping_option: 'KEJU',
          qty_pcs: 1,
        },
      ],
    };

    const result = serializeTrackedOrder(rawOrder);
    expect(result).toEqual({
      order_code: 'SMY-20261206-XYZ123',
      customer_name: 'Bu** S***',
      status: 'DIPROSES',
      payment_status: 'BELUM_DIBAYAR',
      fulfillment_date: '2026-12-06',
      items: [
        {
          product_type: 'OKONOMIYAKI',
          box_quantity: 1,
          pieces_per_box: 1,
          topping_option: 'KEJU',
        },
      ],
    });
    expect(Object.keys(result)).toEqual([
      'order_code',
      'customer_name',
      'status',
      'payment_status',
      'fulfillment_date',
      'items',
    ]);
  });

  it('menyamarkan berbagai format nama pelanggan dengan aman', () => {
    expect(maskCustomerName('Ani')).toBe('An*');
    expect(maskCustomerName('A')).toBe('*');
    expect(maskCustomerName('  ')).toBe('Pelanggan');
    expect(maskCustomerName(null)).toBe('Pelanggan');
  });

  it('getReadOnlyOrderDetail bersifat baca-saja dan melempar 503 jika DB tidak tersedia', async () => {
    const db = {
      order: {
        findUnique: vi.fn(async () => ({
          order_code: 'SMY-001',
          customer_name: 'Rina',
          customer_whatsapp: '+628111111111',
          status: 'SELESAI',
          payment_status: 'LUNAS',
          fulfillment_date: '2026-12-01',
          items: [],
        })),
      },
    };

    const detail = await getReadOnlyOrderDetail(db, 'smy-001');
    expect(detail.order_code).toBe('SMY-001');
    expect(detail.customer_name).toBe('Ri**');

    await expect(getReadOnlyOrderDetail(null, 'SMY-001')).rejects.toMatchObject({
      statusCode: 503,
      code: 'SERVICE_UNAVAILABLE',
    });
  });

  it('menolak metode tulis (PUT/PATCH/DELETE) dan GET pada endpoint publik pelacakan', async () => {
    const db = { order: { findUnique: vi.fn() } };
    const app = createApp({ db });

    for (const method of ['get', 'put', 'patch', 'delete']) {
      const res = await request(app)[method]('/api/v1/public/order-tracking');
      expect(res.status).toBe(404);
    }
    expect(db.order.findUnique).not.toHaveBeenCalled();
  });
});
