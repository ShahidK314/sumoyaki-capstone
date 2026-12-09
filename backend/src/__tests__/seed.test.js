import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, vi } from 'vitest';
import {
  normalizeDummyWhatsapp,
  mapOrderStatus,
  mapPaymentStatus,
  mapProductType,
  mapToppingOption,
  readOrdersFromWorkbook,
  seedDatabase,
} from '../../prisma/seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FINAL_PATH = path.resolve(__dirname, '../../../docs/DATA_FINAL.xlsx');

describe('Prisma Seed (DATA_FINAL.xlsx)', () => {
  it('membaca tepat 997 baris item menjadi 948 transaksi unik dengan nomor WA 12 digit awalan 0', () => {
    const { totalRows, orders } = readOrdersFromWorkbook(DATA_FINAL_PATH);
    expect(totalRows).toBe(997);
    expect(orders).toHaveLength(948);

    const totalItems = orders.reduce((sum, order) => sum + order.items.length, 0);
    expect(totalItems).toBe(997);
    expect(orders[0].order_code).toBe('SMY-001');
    expect(orders[orders.length - 1].order_code).toBe('SMY-948');

    for (const order of orders) {
      expect(order.customer_whatsapp).toMatch(/^0\d{11}$/);
      for (const item of order.items) {
        expect(item).not.toHaveProperty('price_per_box');
        expect(item).not.toHaveProperty('total_price');
      }
    }
  });

  it('memetakan status, produk, topping, dan nomor WA dummy dengan benar', () => {
    expect(normalizeDummyWhatsapp('085300001107')).toBe('085300001107');
    expect(normalizeDummyWhatsapp('85300001107')).toBe('085300001107');
    expect(mapOrderStatus('Selesai')).toBe('SELESAI');
    expect(mapOrderStatus('Dibatalkan')).toBe('DIBATALKAN');
    expect(mapPaymentStatus('Lunas')).toBe('LUNAS');
    expect(mapPaymentStatus('Belum Dibayar')).toBe('BELUM_DIBAYAR');
    expect(mapProductType('Takoyaki')).toBe('TAKOYAKI');
    expect(mapProductType('Okonomiyaki')).toBe('OKONOMIYAKI');
    expect(mapToppingOption('Campur')).toBe('CAMPUR');
    expect(mapToppingOption('Keju')).toBe('KEJU');
    expect(mapToppingOption('Octopus')).toBe('OCTOPUS');
  });

  it('melewati seed admin dengan aman saat ADMIN_* kosong dan menjalankan upsert idempoten', async () => {
    const adminUpsert = vi.fn();
    const orderMap = new Map();
    let itemCounter = 0;

    const fakePrisma = {
      adminUser: {
        upsert: adminUpsert,
        count: vi.fn(async () => 0),
      },
      order: {
        upsert: vi.fn(async ({ where, create, update }) => {
          const existing = orderMap.get(where.order_code);
          if (!existing) {
            orderMap.set(where.order_code, {
              ...create,
              items: create.items.create.map((it) => ({ id: `item-${++itemCounter}`, ...it })),
            });
          } else {
            orderMap.set(where.order_code, {
              ...existing,
              ...update,
              items: update.items.create.map((it) => ({ id: `item-${++itemCounter}`, ...it })),
            });
          }
          return orderMap.get(where.order_code);
        }),
        count: vi.fn(async () => orderMap.size),
      },
      orderItem: {
        count: vi.fn(async () =>
          [...orderMap.values()].reduce((sum, o) => sum + o.items.length, 0)
        ),
      },
    };

    const firstRun = await seedDatabase({
      prisma: fakePrisma,
      xlsxPath: DATA_FINAL_PATH,
      env: {},
    });
    const secondRun = await seedDatabase({
      prisma: fakePrisma,
      xlsxPath: DATA_FINAL_PATH,
      env: {},
    });

    expect(adminUpsert).not.toHaveBeenCalled();
    expect(firstRun).toEqual({ adminCount: 0, orderCount: 948, itemCount: 997 });
    expect(secondRun).toEqual({ adminCount: 0, orderCount: 948, itemCount: 997 });
  });
});
