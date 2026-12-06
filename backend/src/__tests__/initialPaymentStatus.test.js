import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../app.js';
import { createOrder } from '../services/orderService.js';

const schemaPath = path.resolve(import.meta.dirname, '../../prisma/schema.prisma');

function createInMemoryMockDb() {
  const store = { orders: [], items: [], logs: [] };
  let seq = 1;

  const tx = {
    order: {
      create: vi.fn(async ({ data }) => {
        const row = { id: `order-${seq++}`, created_at: new Date(), ...data };
        store.orders.push(row);
        return row;
      }),
    },
    orderItem: {
      create: vi.fn(async ({ data }) => {
        const row = { id: `item-${seq++}`, ...data };
        store.items.push(row);
        return row;
      }),
    },
    orderStatusLog: {
      create: vi.fn(async ({ data }) => {
        const row = { id: `log-${seq++}`, changed_at: new Date(), ...data };
        store.logs.push(row);
        return row;
      }),
    },
  };

  return {
    store,
    $transaction: vi.fn(async (fn) => fn(tx)),
  };
}

describe('Initial Payment Status BELUM_DIBAYAR (BR-05 / FS-15)', () => {
  it('schema.prisma menetapkan default BELUM_DIBAYAR pada Order.payment_status dan DIPROSES pada Order.status', () => {
    const schema = fs.readFileSync(schemaPath, 'utf8');
    expect(schema).toMatch(/status\s+OrderStatus\s+@default\(DIPROSES\)/);
    expect(schema).toMatch(/payment_status\s+PaymentStatus\s+@default\(BELUM_DIBAYAR\)/);
  });

  it('createOrder selalu menetapkan payment_status BELUM_DIBAYAR baik untuk source MANUAL maupun AI', async () => {
    const db = createInMemoryMockDb();
    const basePayload = {
      customer_name: 'Sari',
      customer_whatsapp: '+6281234567890',
      fulfillment_date: '2026-12-06',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 1,
          pieces_per_box: 10,
          topping_option: 'OCTOPUS',
        },
      ],
    };

    const manualOrder = await createOrder(db, { payload: basePayload, source: 'MANUAL', adminId: 'admin-1' });
    const aiOrder = await createOrder(db, { payload: basePayload, source: 'AI', adminId: 'admin-1' });

    expect(manualOrder.payment_status).toBe('BELUM_DIBAYAR');
    expect(manualOrder.status).toBe('DIPROSES');
    expect(aiOrder.payment_status).toBe('BELUM_DIBAYAR');
    expect(aiOrder.status).toBe('DIPROSES');
    expect(db.store.orders.every((o) => o.payment_status === 'BELUM_DIBAYAR')).toBe(true);
  });

  it('POST /api/v1/orders menolak payload yang mencoba menyetel payment_status atau status secara langsung', async () => {
    const db = createInMemoryMockDb();
    const app = createApp({
      db,
      attachSession: (req, _res, next) => {
        req.admin = { id: 'admin-1' };
        next();
      },
    });

    const res = await request(app)
      .post('/api/v1/orders')
      .send({
        customer_name: 'Sari',
        customer_whatsapp: '081234567890',
        fulfillment_date: '2026-12-06',
        payment_status: 'LUNAS',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 1,
            pieces_per_box: 10,
            topping_option: 'OCTOPUS',
          },
        ],
      });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(db.$transaction).not.toHaveBeenCalled();
  });
});
