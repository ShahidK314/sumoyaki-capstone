import { describe, it, expect } from 'vitest';
import { createOrder, getOrderById } from '../services/orderService.js';
import { validateCreateOrderPayload } from '../validators/orderValidator.js';

function createStatefulTransactionalDb() {
  const tables = { orders: [], orderItems: [], orderStatusLogs: [] };
  let seq = 1;
  let injectFailure = null;

  return {
    tables,
    setFailure(mode) {
      injectFailure = mode;
    },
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
            if (tables.orders.some((o) => o.order_code === data.order_code)) {
              const err = new Error('Unique constraint');
              err.code = 'P2002';
              throw err;
            }
            const row = { id: `ord-${seq++}`, created_at: new Date(), ...data };
            snapshot.orders.push(row);
            return row;
          },
        },
        orderItem: {
          create: async ({ data }) => {
            if (injectFailure === 'ITEM_WRITE_ERROR') {
              throw new Error('Simulated item constraint failure');
            }
            const row = { id: `itm-${seq++}`, created_at: new Date(), ...data };
            snapshot.orderItems.push(row);
            return row;
          },
        },
        orderStatusLog: {
          create: async ({ data }) => {
            if (injectFailure === 'STATUS_LOG_ERROR') {
              throw new Error('Simulated status log failure');
            }
            const row = { id: `log-${seq++}`, changed_at: new Date(), ...data };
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

describe('Uji Integrasi Penyimpanan Pesanan Transaksional (CAT-18)', () => {
  it('menyimpan pesanan, item, dan topping secara atomik lalu membukanya kembali dengan detail lengkap', async () => {
    const db = createStatefulTransactionalDb();
    const validation = validateCreateOrderPayload({
      customer_name: 'Rina Maharani',
      customer_whatsapp: '0812-0000-1201',
      fulfillment_date: '2026-12-06',
      notes: 'Kemasan rapi',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 2,
          pieces_per_box: 10,
          topping_option: 'CAMPUR',
        },
        {
          product_type: 'OKONOMIYAKI',
          box_quantity: 3,
          pieces_per_box: 1,
          topping_option: 'OCTOPUS',
        },
      ],
    });
    expect(validation.valid).toBe(true);

    const created = await createOrder(db, {
      payload: validation.value,
      source: 'MANUAL',
      adminId: 'admin-1',
    });

    const reopened = await getOrderById(db, created.id);
    expect(reopened).not.toBeNull();
    expect(reopened.order_code).toBe(created.order_code);
    expect(reopened.customer_whatsapp).toBe('+6281200001201');
    expect(reopened.status).toBe('DIPROSES');
    expect(reopened.payment_status).toBe('BELUM_DIBAYAR');
    expect(reopened.items).toHaveLength(2);
    expect(reopened.items[0]).toMatchObject({
      product_type: 'TAKOYAKI',
      box_quantity: 2,
      pieces_per_box: 10,
      qty_pcs: 20,
      topping_option: 'CAMPUR',
    });
    expect(reopened.items[1]).toMatchObject({
      product_type: 'OKONOMIYAKI',
      box_quantity: 3,
      pieces_per_box: 1,
      qty_pcs: 3,
      topping_option: 'OCTOPUS',
    });
    expect(reopened.status_logs).toHaveLength(1);
    expect(reopened.status_logs[0].new_status).toBe('DIPROSES');
    expect(reopened).not.toHaveProperty('total_price');
  });

  it('membatalkan seluruh perubahan (rollback) saat gagal menulis item atau log dan tidak meninggalkan data parsial', async () => {
    const db = createStatefulTransactionalDb();
    const validation = validateCreateOrderPayload({
      customer_name: 'Budi Santoso',
      customer_whatsapp: '081300002284',
      fulfillment_date: '2026-12-06',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 1,
          pieces_per_box: 15,
          topping_option: 'KEJU',
        },
      ],
    });

    db.setFailure('ITEM_WRITE_ERROR');
    await expect(
      createOrder(db, { payload: validation.value, source: 'MANUAL', adminId: 'admin-1' })
    ).rejects.toThrow('Simulated item constraint failure');
    expect(db.tables.orders).toHaveLength(0);
    expect(db.tables.orderItems).toHaveLength(0);
    expect(db.tables.orderStatusLogs).toHaveLength(0);

    db.setFailure('STATUS_LOG_ERROR');
    await expect(
      createOrder(db, { payload: validation.value, source: 'MANUAL', adminId: 'admin-1' })
    ).rejects.toThrow('Simulated status log failure');
    expect(db.tables.orders).toHaveLength(0);
    expect(db.tables.orderItems).toHaveLength(0);
    expect(db.tables.orderStatusLogs).toHaveLength(0);

    // Setelah gangguan pulih, simpan berikutnya berhasil bersih
    db.setFailure(null);
    const saved = await createOrder(db, {
      payload: validation.value,
      source: 'MANUAL',
      adminId: 'admin-1',
    });
    expect(db.tables.orders).toHaveLength(1);
    expect(saved.items[0].qty_pcs).toBe(15);
  });
});
