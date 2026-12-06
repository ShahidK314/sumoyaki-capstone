import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

function makeDraftDb(initialDraft = null) {
  let storedDraft = initialDraft ? { ...initialDraft } : null;
  const orderCreate = vi.fn();

  return {
    getStoredDraft: () => storedDraft,
    orderCreate,
    aiExtractionDraft: {
      findUnique: vi.fn(async ({ where }) => {
        if (storedDraft && storedDraft.id === where.id) {
          return { ...storedDraft };
        }
        return null;
      }),
      update: vi.fn(async ({ where, data }) => {
        if (!storedDraft || storedDraft.id !== where.id) {
          throw new Error('Not found');
        }
        storedDraft = {
          ...storedDraft,
          ...data,
          updated_at: new Date('2026-12-06T12:00:00Z'),
        };
        return { ...storedDraft };
      }),
    },
    order: {
      create: orderCreate,
    },
  };
}

describe('PATCH /api/v1/ai/drafts/:draftId', () => {
  const adminMiddleware = (req, _res, next) => {
    req.admin = { id: 'admin-1', name: 'Admin Sumoyaki' };
    next();
  };

  it('saves Admin corrections on PENDING draft, clears resolved uncertain fields, and does not create an order', async () => {
    const db = makeDraftDb({
      id: 'draft-1',
      status: 'PENDING',
      extracted_data: {
        customer_name: 'Rina',
        customer_whatsapp: null,
        fulfillment_date: '2026-12-10',
        notes: '',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 2,
            pieces_per_box: 10,
            qty_pcs: 20,
            topping_option: null,
          },
        ],
      },
      uncertain_fields: ['customer_whatsapp', 'items[0].topping_option', 'fulfillment_time'],
      extraction_meta: { missing_fields: ['customer_whatsapp', 'items[0].topping_option'] },
    });

    const app = createApp({ db, attachSession: adminMiddleware });
    const res = await request(app)
      .patch('/api/v1/ai/drafts/draft-1')
      .send({
        customer_whatsapp: '081234567890',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 2,
            pieces_per_box: 10,
            topping_option: 'CAMPUR',
          },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('PENDING');
    expect(res.body.data.extraction.customer_whatsapp).toBe('081234567890');
    expect(res.body.data.extraction.items[0].topping_option).toBe('CAMPUR');
    expect(res.body.data.extraction.items[0].qty_pcs).toBe(20);
    expect(res.body.data.missing_fields).toEqual([]);
    expect(res.body.data.uncertain_fields).toEqual(['fulfillment_time']);
    expect(db.orderCreate).not.toHaveBeenCalled();
  });

  it('rejects forbidden domain fields like price_per_box or topping_mode on draft correction', async () => {
    const db = makeDraftDb({
      id: 'draft-1',
      status: 'PENDING',
      extracted_data: {},
      uncertain_fields: [],
    });
    const app = createApp({ db, attachSession: adminMiddleware });

    const res = await request(app)
      .patch('/api/v1/ai/drafts/draft-1')
      .send({
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 1,
            pieces_per_box: 10,
            topping_option: 'CAMPUR',
            topping_mode: 'MIX',
          },
        ],
      });

    expect(res.status).toBe(422);
  });

  it('returns 404 when draft does not exist and 409 when draft is already CONFIRMED', async () => {
    const dbMissing = makeDraftDb(null);
    const appMissing = createApp({ db: dbMissing, attachSession: adminMiddleware });
    const res404 = await request(appMissing)
      .patch('/api/v1/ai/drafts/missing-id')
      .send({ customer_name: 'Budi' });
    expect(res404.status).toBe(404);
    expect(res404.body.error.code).toBe('DRAFT_NOT_FOUND');

    const dbConfirmed = makeDraftDb({
      id: 'draft-confirmed',
      status: 'CONFIRMED',
      extracted_data: {},
      uncertain_fields: [],
    });
    const appConfirmed = createApp({ db: dbConfirmed, attachSession: adminMiddleware });
    const res409 = await request(appConfirmed)
      .patch('/api/v1/ai/drafts/draft-confirmed')
      .send({ customer_name: 'Budi' });
    expect(res409.status).toBe(409);
    expect(res409.body.error.code).toBe('DRAFT_NOT_EDITABLE');
  });
});
