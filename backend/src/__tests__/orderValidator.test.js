import { describe, it, expect, vi } from 'vitest';
import {
  validateCreateOrderPayload,
  validateRequest,
  createOrderBodySchema,
} from '../validators/orderValidator.js';

describe('Validasi Payload Pesanan Backend (Joi, BR-09, BR-10, Q-14, Q-34)', () => {
  it('menerima payload valid dan menormalisasi nomor WhatsApp ke format +62', () => {
    const result = validateCreateOrderPayload({
      customer_name: '  Ibu Rina  ',
      customer_whatsapp: '0812-0000-1201',
      fulfillment_date: '2026-12-06',
      notes: 'antar sore',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 2,
          pieces_per_box: 10,
          topping_option: 'CAMPUR',
        },
        {
          product_type: 'OKONOMIYAKI',
          box_quantity: 1,
          pieces_per_box: 1,
          topping_option: 'OCTOPUS',
        },
      ],
    });

    expect(result.valid).toBe(true);
    expect(result.value.customer_name).toBe('Ibu Rina');
    expect(result.value.customer_whatsapp).toBe('+6281200001201');

    for (const variant of ['085300001107', '+6285300001107', '6285300001107']) {
      const normalizedRes = validateCreateOrderPayload({
        customer_name: 'Pelanggan Uji',
        customer_whatsapp: variant,
        fulfillment_date: '2026-12-06',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 1,
            pieces_per_box: 5,
            topping_option: 'KEJU',
          },
        ],
      });
      expect(normalizedRes.valid).toBe(true);
      expect(normalizedRes.value.customer_whatsapp).toBe('+6285300001107');
    }
  });

  it('menolak pieces_per_box yang tidak sesuai produk (BR-10)', () => {
    const takoyakiWrong = validateCreateOrderPayload({
      customer_name: 'Budi',
      customer_whatsapp: '081300002284',
      fulfillment_date: '2026-12-06',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 1,
          pieces_per_box: 1,
          topping_option: 'KEJU',
        },
      ],
    });

    expect(takoyakiWrong.valid).toBe(false);
    expect(takoyakiWrong.error.statusCode).toBe(422);
    expect(takoyakiWrong.error.body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          field: 'items[0].pieces_per_box',
          message: expect.stringContaining('Takoyaki hanya boleh 5, 10, atau 15 pcs'),
        }),
      ])
    );

    const okonomiyakiWrong = validateCreateOrderPayload({
      customer_name: 'Budi',
      customer_whatsapp: '081300002284',
      fulfillment_date: '2026-12-06',
      items: [
        {
          product_type: 'OKONOMIYAKI',
          box_quantity: 1,
          pieces_per_box: 10,
          topping_option: 'OCTOPUS',
        },
      ],
    });

    expect(okonomiyakiWrong.valid).toBe(false);
    expect(okonomiyakiWrong.error.body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          field: 'items[0].pieces_per_box',
          message: expect.stringContaining('Okonomiyaki hanya boleh 1 pcs'),
        }),
      ])
    );
  });

  it('menolak topping Polos/Sosis serta field terlarang (harga, source, draft_id, order_item_toppings)', () => {
    const badTopping = validateCreateOrderPayload({
      customer_name: 'Dewi',
      customer_whatsapp: '085700003342',
      fulfillment_date: '2026-12-06',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 1,
          pieces_per_box: 5,
          topping_option: 'POLOS',
        },
      ],
    });
    expect(badTopping.valid).toBe(false);

    const injectedPrice = validateCreateOrderPayload({
      customer_name: 'Dewi',
      customer_whatsapp: '085700003342',
      fulfillment_date: '2026-12-06',
      total_price: 50000,
      source: 'AI',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 1,
          pieces_per_box: 5,
          topping_option: 'KEJU',
        },
      ],
    });
    expect(injectedPrice.valid).toBe(false);
    expect(injectedPrice.error.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('menolak tanggal kalender tidak valid dan nomor WhatsApp tidak valid tanpa membocorkan PII', () => {
    const res = validateCreateOrderPayload({
      customer_name: 'Rina',
      customer_whatsapp: '08123',
      fulfillment_date: '2026-02-30',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 0,
          pieces_per_box: 10,
          topping_option: 'OCTOPUS',
        },
      ],
    });

    expect(res.valid).toBe(false);
    const serialized = JSON.stringify(res.error.body);
    expect(serialized).not.toContain('08123');
    expect(serialized).not.toContain('Rina');
  });

  it('middleware validateRequest mengembalikan 422 VALIDATION_ERROR saat body tidak valid dan lanjut next() saat valid', () => {
    const mw = validateRequest({ body: createOrderBodySchema });
    const next = vi.fn();
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    mw({ body: {} }, res, next);
    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({ code: 'VALIDATION_ERROR' }),
      })
    );
    expect(next).not.toHaveBeenCalled();

    const validReq = {
      body: {
        customer_name: 'Siti',
        customer_whatsapp: '087800005560',
        fulfillment_date: '2026-12-06',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 2,
            pieces_per_box: 5,
            topping_option: 'OCTOPUS',
          },
        ],
      },
    };
    mw(validReq, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(validReq.body.customer_whatsapp).toBe('+6287800005560');
  });
});
