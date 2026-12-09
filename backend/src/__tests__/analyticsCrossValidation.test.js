import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FINAL_XLSX_PATH = path.resolve(__dirname, '../../../docs/DATA_FINAL.xlsx');

function mapStatus(raw) {
  const s = String(raw ?? '').trim().toUpperCase();
  if (s === 'DIPROSES') return 'DIPROSES';
  if (s === 'SELESAI') return 'SELESAI';
  if (s === 'DIBATALKAN') return 'DIBATALKAN';
  throw new Error(`Unknown status: ${raw}`);
}

function mapPaymentStatus(raw) {
  const s = String(raw ?? '').trim().toUpperCase().replace(/\s+/g, '_');
  if (s === 'LUNAS') return 'LUNAS';
  if (s === 'BELUM_DIBAYAR') return 'BELUM_DIBAYAR';
  throw new Error(`Unknown payment status: ${raw}`);
}

function mapProductType(raw) {
  const s = String(raw ?? '').trim().toUpperCase();
  if (s === 'TAKOYAKI' || s === 'OKONOMIYAKI') return s;
  throw new Error(`Unknown product type: ${raw}`);
}

function mapToppingOption(raw) {
  const s = String(raw ?? '').trim().toUpperCase();
  if (s === 'OCTOPUS' || s === 'KEJU' || s === 'CAMPUR') return s;
  throw new Error(`Unknown topping option: ${raw}`);
}

function loadFinalOrders() {
  const wb = XLSX.readFile(DATA_FINAL_XLSX_PATH, { raw: false });
  const ws = wb.Sheets.Data_Pesanan;
  const rows = XLSX.utils.sheet_to_json(ws, { raw: false, defval: '' });
  const orderMap = new Map();

  for (const row of rows) {
    const code = String(row.kode_pesanan).trim();
    if (!orderMap.has(code)) {
      orderMap.set(code, {
        id: code,
        order_code: code,
        status: mapStatus(row.status_pesanan),
        payment_status: mapPaymentStatus(row.status_pembayaran),
        fulfillment_date: new Date(`${String(row.tanggal_pengantaran).trim()}T00:00:00.000Z`),
        items: [],
      });
    }
    orderMap.get(code).items.push({
      product_type: mapProductType(row.jenis_produk),
      pieces_per_box: Number(row.isi_per_box),
      box_quantity: Number(row.jumlah_box),
      qty_pcs: Number(row.qty_pcs),
      topping_option: mapToppingOption(row.topping),
    });
  }

  return [...orderMap.values()];
}

function createDatasetMockDb(orders) {
  return {
    order: {
      findMany: async ({ where = {}, include = {} } = {}) => {
        return orders
          .filter((order) => {
            if (where.status?.not && order.status === where.status.not) return false;
            if (where.fulfillment_date) {
              const dt = new Date(order.fulfillment_date);
              if (where.fulfillment_date.gte && dt < where.fulfillment_date.gte) return false;
              if (where.fulfillment_date.lt && dt >= where.fulfillment_date.lt) return false;
            }
            return true;
          })
          .map((o) => ({
            ...o,
            ...(include.items ? { items: o.items } : {}),
          }));
      },
    },
  };
}

function makeAuthedApp(orders) {
  return createApp({
    db: createDatasetMockDb(orders),
    attachSession: (req, _res, next) => {
      req.admin = { id: 'admin-1', name: 'Owner' };
      next();
    },
  });
}

function computeManualReference(orders, { month = null, year = null } = {}) {
  const scoped = orders.filter((o) => {
    const dt = o.fulfillment_date;
    if (year !== null && dt.getUTCFullYear() !== year) return false;
    if (month !== null && dt.getUTCMonth() + 1 !== month) return false;
    return true;
  });

  const active = scoped.filter((o) => o.status !== 'DIBATALKAN');
  const cancelled = scoped.filter((o) => o.status === 'DIBATALKAN');

  const paymentCounts = { BELUM_DIBAYAR: 0, LUNAS: 0 };
  for (const o of scoped) {
    paymentCounts[o.payment_status] += 1;
  }

  const toppingFreq = { OCTOPUS: 0, KEJU: 0, CAMPUR: 0 };
  const toppingBoxes = { OCTOPUS: 0, KEJU: 0, CAMPUR: 0 };
  const takoOrders = new Set();
  const okonoOrders = new Set();
  let takoBoxes = 0;
  let takoPcs = 0;
  let okonoBoxes = 0;
  let okonoPcs = 0;
  const portionBoxes = { 5: 0, 10: 0, 15: 0 };

  for (const o of active) {
    for (const it of o.items) {
      toppingFreq[it.topping_option] += 1;
      toppingBoxes[it.topping_option] += it.box_quantity;
      if (it.product_type === 'TAKOYAKI') {
        takoOrders.add(o.id);
        takoBoxes += it.box_quantity;
        takoPcs += it.box_quantity * it.pieces_per_box;
        portionBoxes[it.pieces_per_box] += it.box_quantity;
      } else if (it.product_type === 'OKONOMIYAKI') {
        okonoOrders.add(o.id);
        okonoBoxes += it.box_quantity;
        okonoPcs += it.box_quantity * 1;
      }
    }
  }

  return {
    totalOperational: scoped.length,
    totalActive: active.length,
    totalCancelled: cancelled.length,
    paymentCounts,
    toppingFreq,
    toppingBoxes,
    takoOrders: takoOrders.size,
    takoBoxes,
    takoPcs,
    okonoOrders: okonoOrders.size,
    okonoBoxes,
    okonoPcs,
    portionBoxes,
  };
}

describe('Uji Silang Hasil Agregasi API-16..API-19 vs DATA_FINAL', () => {
  const allOrders = loadFinalOrders();

  it('dataset DATA_FINAL memiliki 948 pesanan unik dan 997 item', () => {
    const totalItems = allOrders.reduce((sum, o) => sum + o.items.length, 0);
    expect(allOrders.length).toBe(948);
    expect(totalItems).toBe(997);
  });

  it('hasil API-16..API-19 tanpa filter cocok 100% dengan hitungan manual DATA_FINAL', async () => {
    const app = makeAuthedApp(allOrders);
    const ref = computeManualReference(allOrders);

    const [sumRes, topRes, prodRes, trendRes] = await Promise.all([
      request(app).get('/api/v1/dashboard/summary'),
      request(app).get('/api/v1/analytics/toppings'),
      request(app).get('/api/v1/analytics/products'),
      request(app).get('/api/v1/analytics/trends'),
    ]);

    expect(sumRes.status).toBe(200);
    expect(topRes.status).toBe(200);
    expect(prodRes.status).toBe(200);
    expect(trendRes.status).toBe(200);

    // API-16: active vs operational
    expect(sumRes.body.data.total_orders).toBe(ref.totalActive);
    const cancelledRow = sumRes.body.data.by_status.find((s) => s.status === 'DIBATALKAN');
    expect(cancelledRow.count).toBe(ref.totalCancelled);
    const payTotal = sumRes.body.data.by_payment_status.reduce((s, p) => s + p.count, 0);
    expect(payTotal).toBe(ref.totalOperational);

    // API-17: toppings (whole category, excluding DIBATALKAN)
    for (const t of topRes.body.data.toppings) {
      expect(t.topping_frequency).toBe(ref.toppingFreq[t.topping_option]);
      expect(t.topping_box_count).toBe(ref.toppingBoxes[t.topping_option]);
    }

    // API-18: products, takoyaki portions (5/10/15), and okonomiyaki (1 pcs/box)
    const takoProd = prodRes.body.data.products.find((p) => p.product_type === 'TAKOYAKI');
    const okonoProd = prodRes.body.data.products.find((p) => p.product_type === 'OKONOMIYAKI');
    expect(takoProd).toMatchObject({
      order_count: ref.takoOrders,
      box_quantity: ref.takoBoxes,
      qty_pcs: ref.takoPcs,
    });
    expect(okonoProd).toMatchObject({
      order_count: ref.okonoOrders,
      box_quantity: ref.okonoBoxes,
      qty_pcs: ref.okonoPcs,
    });
    expect(prodRes.body.data.okonomiyaki).toMatchObject({
      pieces_per_box: 1,
      order_count: ref.okonoOrders,
      box_quantity: ref.okonoBoxes,
      qty_pcs: ref.okonoPcs,
    });
    for (const p of prodRes.body.data.takoyaki_portions) {
      expect(p.box_quantity).toBe(ref.portionBoxes[p.pieces_per_box]);
    }

    // API-19: sum of weekly trend order_count equals totalActive
    const trendSum = trendRes.body.data.points.reduce((s, pt) => s + pt.order_count, 0);
    expect(trendSum).toBe(ref.totalActive);
  });

  it('hasil API-16..API-19 dengan filter month=8&year=2026 cocok dengan hitungan manual', async () => {
    const app = makeAuthedApp(allOrders);
    const ref = computeManualReference(allOrders, { month: 8, year: 2026 });

    const [sumRes, topRes, prodRes, trendRes] = await Promise.all([
      request(app).get('/api/v1/dashboard/summary?month=8&year=2026'),
      request(app).get('/api/v1/analytics/toppings?month=8&year=2026'),
      request(app).get('/api/v1/analytics/products?month=8&year=2026'),
      request(app).get('/api/v1/analytics/trends?month=8&year=2026'),
    ]);

    expect(sumRes.body.data.total_orders).toBe(ref.totalActive);
    const payTotal = sumRes.body.data.by_payment_status.reduce((s, p) => s + p.count, 0);
    expect(payTotal).toBe(ref.totalOperational);

    for (const t of topRes.body.data.toppings) {
      expect(t.topping_frequency).toBe(ref.toppingFreq[t.topping_option]);
      expect(t.topping_box_count).toBe(ref.toppingBoxes[t.topping_option]);
    }

    expect(prodRes.body.data.okonomiyaki.box_quantity).toBe(ref.okonoBoxes);
    expect(prodRes.body.data.okonomiyaki.qty_pcs).toBe(ref.okonoPcs);

    const trendSum = trendRes.body.data.points.reduce((s, pt) => s + pt.order_count, 0);
    expect(trendSum).toBe(ref.totalActive);
  });
});
