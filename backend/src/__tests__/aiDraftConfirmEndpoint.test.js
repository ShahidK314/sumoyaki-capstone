import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function makeConfirmDb(initialDraft) {
  let draft = initialDraft ? { ...initialDraft } : null;
  const orders = [];

  const db = {
    orders,
    getDraft: () => draft,
    $transaction: vi.fn(async (fn) => {
      const tx = {
        order: {
          create: vi.fn(async ({ data }) => {
            const created = {
              id: `order-${orders.length + 1}`,
              ...data,
              created_at: new Date('2026-12-06T12:00:00Z'),
              updated_at: new Date('2026-12-06T12:00:00Z'),
            };
            orders.push({ ...created, items: [], status_logs: [] });
            return created;
          }),
        },
        orderItem: {
          create: vi.fn(async ({ data }) => {
            const item = { id: `item-${Math.random().toString(36).slice(2, 7)}`, ...data };
            const target = orders.find((o) => o.id === data.order_id);
            if (target) target.items.push(item);
            return item;
          }),
        },
        orderStatusLog: {
          create: vi.fn(async ({ data }) => {
            const log = { id: `log-${Math.random().toString(36).slice(2, 7)}`, ...data };
            const target = orders.find((o) => o.id === data.order_id);
            if (target) target.status_logs.push(log);
            return log;
          }),
        },
      };
      return fn(tx);
    }),
    order: {
      findUnique: vi.fn(async ({ where }) => {
        const found = orders.find((o) => o.id === where.id);
        return found || null;
      }),
    },
    aiExtractionDraft: {
      findUnique: vi.fn(async ({ where }) => (draft && draft.id === where.id ? { ...draft } : null)),
      update: vi.fn(async ({ where, data }) => {
        if (!draft || draft.id !== where.id) throw new Error('Not found');
        draft = { ...draft, ...data };
        return { ...draft };
      }),
    },
  };

  return db;
}

describe('POST /api/v1/ai/drafts/:draftId/confirm', () => {
  const adminMiddleware = (req, _res, next) => {
    req.admin = { id: 'admin-1', name: 'Admin Sumoyaki' };
    next();
  };

  it('confirms a complete PENDING draft via shared orderService.createOrder and is idempotent on repeat calls', async () => {
    const db = makeConfirmDb({
      id: 'draft-1',
      status: 'PENDING',
      confirmed_order_id: null,
      extracted_data: {
        customer_name: 'Rina',
        customer_whatsapp: '081234567890',
        fulfillment_date: '2026-12-10',
        notes: 'Tanpa saus pedas',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 2,
            pieces_per_box: 10,
            topping_option: 'CAMPUR',
          },
        ],
      },
      uncertain_fields: [],
    });

    const app = createApp({ db, attachSession: adminMiddleware });

    const firstRes = await request(app).post('/api/v1/ai/drafts/draft-1/confirm').send({});
    expect(firstRes.status).toBe(201);
    expect(firstRes.body.data.status).toBe('CONFIRMED');
    expect(firstRes.body.data.idempotent).toBe(false);
    expect(firstRes.body.data.order.source).toBe('AI');
    expect(firstRes.body.data.order.order_code).toMatch(/^SMY-20261210-/);
    expect(db.orders).toHaveLength(1);

    // Second confirmation on the same draft must NOT create a duplicate order
    const secondRes = await request(app).post('/api/v1/ai/drafts/draft-1/confirm').send({});
    expect(secondRes.status).toBe(200);
    expect(secondRes.body.data.status).toBe('CONFIRMED');
    expect(secondRes.body.data.idempotent).toBe(true);
    expect(secondRes.body.data.order.id).toBe(firstRes.body.data.order.id);
    expect(db.orders).toHaveLength(1);
  });

  it('rejects confirmation with 422 when required fields are still missing on the draft', async () => {
    const db = makeConfirmDb({
      id: 'draft-incomplete',
      status: 'PENDING',
      confirmed_order_id: null,
      extracted_data: {
        customer_name: 'Rina',
        customer_whatsapp: null,
        fulfillment_date: '2026-12-10',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 2,
            pieces_per_box: 10,
            topping_option: null,
          },
        ],
      },
      uncertain_fields: ['customer_whatsapp', 'items[0].topping_option'],
    });

    const app = createApp({ db, attachSession: adminMiddleware });
    const res = await request(app).post('/api/v1/ai/drafts/draft-incomplete/confirm').send({});

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.length).toBeGreaterThanOrEqual(1);
    expect(db.orders).toHaveLength(0);
  });

  it('returns 409 when trying to confirm a DISCARDED draft', async () => {
    const db = makeConfirmDb({
      id: 'draft-discarded',
      status: 'DISCARDED',
      confirmed_order_id: null,
      extracted_data: {},
    });

    const app = createApp({ db, attachSession: adminMiddleware });
    const res = await request(app).post('/api/v1/ai/drafts/draft-discarded/confirm').send({});

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DRAFT_NOT_EDITABLE');
  });

  it('prevents duplicate order creation under concurrent confirmation calls (AC-30 / TS-21)', async () => {
    const db = makeConfirmDb({
      id: 'draft-concurrent',
      status: 'PENDING',
      confirmed_order_id: null,
      extracted_data: {
        customer_name: 'Sari',
        customer_whatsapp: '085300001107',
        fulfillment_date: '2026-12-12',
        notes: '',
        items: [
          {
            product_type: 'OKONOMIYAKI',
            box_quantity: 1,
            pieces_per_box: 1,
            topping_option: 'OCTOPUS',
          },
        ],
      },
      uncertain_fields: [],
    });

    const app = createApp({ db, attachSession: adminMiddleware });

    const [resA, resB] = await Promise.all([
      request(app).post('/api/v1/ai/extractions/draft-concurrent/confirm').send({}),
      request(app).post('/api/v1/ai/extractions/draft-concurrent/confirm').send({}),
    ]);

    const statuses = [resA.status, resB.status].sort((a, b) => a - b);
    expect(statuses).toEqual([200, 201]);
    expect(resA.body.data.order.id).toBe(resB.body.data.order.id);
    expect(db.orders).toHaveLength(1);
  });

  it('supports API-12 GET draft and API-15 PATCH discard while blocking discard on confirmed drafts', async () => {
    const db = makeConfirmDb({
      id: 'draft-lifecycle',
      status: 'PENDING',
      confirmed_order_id: null,
      raw_text: 'Rahasia raw text chat',
      extracted_data: {
        customer_name: 'Budi',
        customer_whatsapp: '+6281234567890',
        fulfillment_date: '2026-12-12',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 1,
            pieces_per_box: 5,
            topping_option: 'KEJU',
          },
        ],
      },
      uncertain_fields: [],
    });

    const app = createApp({ db, attachSession: adminMiddleware });

    const getRes = await request(app).get('/api/v1/ai/extractions/draft-lifecycle');
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.draft_id).toBe('draft-lifecycle');
    expect(getRes.body.data).not.toHaveProperty('raw_text');

    const discardRes = await request(app).patch('/api/v1/ai/extractions/draft-lifecycle/discard').send({});
    expect(discardRes.status).toBe(200);
    expect(discardRes.body.data.status).toBe('DISCARDED');

    // Confirmed draft cannot be discarded (409 DRAFT_ALREADY_CONFIRMED)
    const dbConfirmed = makeConfirmDb({
      id: 'draft-done',
      status: 'CONFIRMED',
      confirmed_order_id: 'order-1',
      extracted_data: {},
    });
    const appConfirmed = createApp({ db: dbConfirmed, attachSession: adminMiddleware });
    const badDiscard = await request(appConfirmed)
      .patch('/api/v1/ai/extractions/draft-done/discard')
      .send({});
    expect(badDiscard.status).toBe(409);
    expect(badDiscard.body.error.code).toBe('DRAFT_ALREADY_CONFIRMED');
  });
});
