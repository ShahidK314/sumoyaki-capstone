import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { createOrder, getOrderById } from '../services/orderService.js';
import { validateCreateOrderPayload } from '../validators/orderValidator.js';

function createE2eDb() {
  const tables = { orders: [], orderItems: [], orderStatusLogs: [], drafts: [] };
  let seq = 1;

  return {
    tables,
    order: {
      findUnique: async ({ where, include }) => {
        const found = tables.orders.find((o) => o.id === where.id);
        if (!found) return null;
        return {
          ...found,
          ...(include?.items
            ? { items: tables.orderItems.filter((it) => it.order_id === found.id) }
            : {}),
          ...(include?.status_logs
            ? { status_logs: tables.orderStatusLogs.filter((l) => l.order_id === found.id) }
            : {}),
        };
      },
      findMany: async () => [...tables.orders],
    },
    $transaction: async (fn) => {
      const snapshot = {
        orders: [...tables.orders],
        orderItems: [...tables.orderItems],
        orderStatusLogs: [...tables.orderStatusLogs],
      };

      const tx = {
        order: {
          create: async ({ data }) => {
            const row = { id: `e2e-ord-${seq++}`, created_at: new Date(), ...data };
            snapshot.orders.push(row);
            return row;
          },
        },
        orderItem: {
          create: async ({ data }) => {
            const row = { id: `e2e-itm-${seq++}`, created_at: new Date(), ...data };
            snapshot.orderItems.push(row);
            return row;
          },
        },
        orderStatusLog: {
          create: async ({ data }) => {
            const row = { id: `e2e-log-${seq++}`, changed_at: new Date(), ...data };
            snapshot.orderStatusLogs.push(row);
            return row;
          },
        },
      };

      const result = await fn(tx);
      tables.orders = snapshot.orders;
      tables.orderItems = snapshot.orderItems;
      tables.orderStatusLogs = snapshot.orderStatusLogs;
      return result;
    },
  };
}

// Simulasi alur konfirmasi draft AI idempoten memakai orderService.createOrder (FS-15, AC-30)
async function confirmAiDraftIdempotent(db, draft, finalData, adminId) {
  if (draft.status !== 'PENDING' || draft.confirmed_order_id) {
    const err = new Error('Draft sudah pernah dikonfirmasi.');
    err.statusCode = 409;
    err.code = 'DRAFT_ALREADY_CONFIRMED';
    throw err;
  }

  const validation = validateCreateOrderPayload(finalData);
  if (!validation.valid) {
    throw validation.error;
  }

  // Lock optimistik sebelum menyimpan pesanan agar konfirmasi paralel tidak membuat duplikat
  draft.status = 'CONFIRMING';
  const order = await createOrder(db, {
    payload: validation.value,
    source: 'AI',
    adminId,
  });
  draft.status = 'CONFIRMED';
  draft.confirmed_order_id = order.id;
  return order;
}

describe('Uji End-to-End Pesanan Manual & Konfirmasi Draft AI (CAT-19)', () => {
  it('jalur manual: POST /api/v1/orders menyimpan pesanan dengan source MANUAL dan terbaca lengkap di detail', async () => {
    const db = createE2eDb();
    const app = createApp({
      db,
      attachSession: (req, _res, next) => {
        req.admin = { id: 'admin-e2e-1', name: 'Pemilik Sumoyaki' };
        next();
      },
    });

    const postRes = await request(app)
      .post('/api/v1/orders')
      .send({
        customer_name: 'Rina Maharani',
        customer_whatsapp: '0812-0000-1201',
        fulfillment_date: '2026-12-06',
        notes: 'Antar ke Jl. Mawar',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 2,
            pieces_per_box: 10,
            topping_option: 'OCTOPUS',
          },
          {
            product_type: 'OKONOMIYAKI',
            box_quantity: 1,
            pieces_per_box: 1,
            topping_option: 'CAMPUR',
          },
        ],
      });

    expect(postRes.status).toBe(201);
    const created = postRes.body.data;
    expect(created.source).toBe('MANUAL');
    expect(created.order_code).toMatch(/^SMY-20261206-[A-Z0-9]{6}$/);

    // Verifikasi muncul di daftar dan detail lengkap
    const list = await db.order.findMany();
    expect(list).toHaveLength(1);

    const detail = await getOrderById(db, created.id);
    expect(detail.order_code).toBe(created.order_code);
    expect(detail.source).toBe('MANUAL');
    expect(detail.items).toHaveLength(2);
    expect(detail.items[0].qty_pcs).toBe(20);
    expect(detail.items[1].qty_pcs).toBe(1);
  });

  it('jalur AI: konfirmasi draft yang dikoreksi menghasilkan 1 pesanan source AI, konfirmasi berulang ditolak 409', async () => {
    const db = createE2eDb();
    const draft = {
      id: 'draft-e2e-1',
      status: 'PENDING',
      confirmed_order_id: null,
      raw_text: 'Kak pesan takoyaki isi 10 dua box octopus buat sabtu',
      uncertain_fields: ['customer_name', 'customer_whatsapp'],
    };

    const correctedFinalData = {
      customer_name: 'Dewi Lestari',
      customer_whatsapp: '0857-0000-3342',
      fulfillment_date: '2026-12-06',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 2,
          pieces_per_box: 10,
          topping_option: 'OCTOPUS',
        },
      ],
    };

    // Konfirmasi pertama berhasil
    const firstOrder = await confirmAiDraftIdempotent(db, draft, correctedFinalData, 'admin-e2e-1');
    expect(firstOrder.source).toBe('AI');
    expect(firstOrder.order_code).toMatch(/^SMY-20261206-[A-Z0-9]{6}$/);

    // Konfirmasi berulang ditolak sebagai DRAFT_ALREADY_CONFIRMED dan tidak menambah pesanan
    await expect(
      confirmAiDraftIdempotent(db, draft, correctedFinalData, 'admin-e2e-1')
    ).rejects.toMatchObject({
      statusCode: 409,
      code: 'DRAFT_ALREADY_CONFIRMED',
    });

    const list = await db.order.findMany();
    expect(list).toHaveLength(1);
    const detail = await getOrderById(db, firstOrder.id);
    expect(detail.source).toBe('AI');
    expect(detail.status_logs[0].new_status).toBe('DIPROSES');
  });
});
